"""Bäume, Blumen, Zäune und Schilder für die Welt, Punkt für Punkt gerechnet. 16 Punkte sind ein Feld."""
import numpy as np, random
from PIL import Image
f=lambda h,k=0:tuple(int(round(c+(255-c)*k if k>0 else c*(1+k))) for c in (int(h[i:i+2],16) for i in (1,3,5)))
def rand(a,k=.4,ton=(20,26,24)):
    from scipy import ndimage as nd
    v=a[...,3]>0;e=v&~nd.binary_erosion(v,border_value=0);a[e,:3]=(a[e,:3]*k+np.array(ton)*(1-k)).astype('uint8');return Image.fromarray(a)
OLIVE=['#3f4f34','#53663c','#66793e','#7a9a42','#93bd4c','#b4dc62']
DUNKEL=['#2b4a3c','#37604a','#447452','#5a9058','#7cb060','#a2cf74']
BIRKE=['#5d7a3c','#76963f','#93b346','#aecb55','#c9e070','#e2f292']
SCHNEE=['#4a6a80','#6f94ac','#a4c3dc','#cfe0f2','#eaf3fd','#ffffff']
SCHOPF=['.......5........','......455.......','......454..5....','..5...4544.54...','..45.44544454...','...4544544544.5.','.5.44544454445..','..4454445444544.','...44344444434..','.4444433443444..','..433.4334.3344.','.33..133.331..3.','.....11...11....']
def krone(w,h,pal,seed=1,spitz=0,frucht=None,schopf=True):
    """Runde Laubkrone aus kleinen Blattschuppen, oben ein heller Schopf"""
    a=np.zeros((h,w,4),'uint8');z=random.Random(seed);cx=(w-1)/2
    def breite(y):
        v=(y+.5)/h
        if spitz:return w/2*(.12+.88*v**.8)*(1-.12*((y//5)%2)) if v<.93 else w/2*.85
        zack=((y//3)%2)*1.3
        return w/2*(max(0,1-abs((v-.56)/.56)**2.5))**.5-zack if v<.56 else w/2*(max(0,1-abs((v-.56)/.46)**3))**.5-zack
    schuppen=[]
    for r,y in enumerate(range(-1,h,3)):
        for x in range(-3,w+3,5):schuppen.append((x+(r%2)*2.5,y))
    for x0,y0 in schuppen:
        d=((x0-cx+1)/(w*.5))**2+((y0-h*.3)/(h*.72))**2;s=.98-d*1.15+z.uniform(-.09,.09)-(.14 if x0>cx+w*.22 else 0);n=max(0,min(3,int(s*4.4)))
        for i in range(5):
            for j in range(4):
                x,y=int(x0+i),y0+j
                if not(0<=x<w and 0<=y<h) or abs(x-cx)>breite(y):continue
                if j==3 and i in(0,4):continue
                a[y,x]=(*f(pal[max(0,n-1) if j==3 or (j==2 and i in (0,4)) else n]),255)
    if schopf: # heller Blätterschopf
        X,Y=int(cx)-7,int(h*.16)
        for y,s in enumerate(SCHOPF):
            for x,c in enumerate(s):
                if c!='.' and a[Y+y,X+x,3]:a[Y+y,X+x]=(*f(pal[int(c)]),255)
    if frucht:
        for x,y in ((.24,.5),(.7,.42),(.46,.72),(.8,.68),(.16,.72)):
            x,y=int(x*w),int(y*h);a[y:y+3,x:x+3]=(*f(frucht),255);a[y,x]=(*f(frucht,.5),255);a[y+2,x+2]=(*f(frucht,-.35),255)
    return a
def baum(w,h,pal,stamm=6,q='#7d6248',**k):
    a=np.zeros((h+stamm,w,4),'uint8');c=w//2
    for y in range(h-3,h+stamm):
        b=3+(1 if y>h+stamm-3 else 0)
        for x in range(c-b,c+b):a[y,x]=(*f(q,.15 if x<c-1 else -.12 if x>c+1 else 0),255)
    kr=krone(w,h,pal,**k);m=kr[...,3]>0;a[:h][m]=kr[m];return rand(a)
def zeichen(z,p):
    a=np.zeros((len(z),max(map(len,z)),4),'uint8')
    for y,s in enumerate(z):
        for x,c in enumerate(s):
            if c in p:a[y,x]=(*f(p[c]),255)
    return Image.fromarray(a)
BLUME=['..aa......','.abba.....','.abcba....','..abba....','...aa.....','.....aa...','....abba..','....abcba.','.....abba.','......aa..']
def blume(q,m):return zeichen(BLUME,{'a':q[0],'b':q[1],'c':m})
def gras(p):
    """Ein Feld hohes Gras: zwei Reihen gezackter Büschel"""
    Z=['....h.......h...','...hm..h...hm...','.h.mm.hm.h.mm..h','.mhmmdmmmmdmmhmm','mmmmdmmmdmmmdmmm','mdmmdmdmmdmmdmdm','dmmddmmdmmddmmdm','dmdddmddmdddmddd']
    a=np.zeros((16,16,4),'uint8');a[:]=(*f(p['m']),255)
    for r in (0,1):
        for y in range(8):
            for x in range(16):
                c=Z[y][(x+r*6)%16];a[r*8+y,x]=(*f(p['g'] if c=='.' else p[c]),255)
    return Image.fromarray(a)
def grasvorn(p):
    a=np.array(gras(p));Z=['....h.......h...','...hm..h...hm...','.h.mm.hm.h.mm..h']
    a[:8]=0
    for y in range(3):
        for x in range(16):
            if Z[y][(x+6)%16]=='.':a[8+y,x]=0
    return Image.fromarray(a[8:])
def zaun(q):
    a=np.zeros((16,32,4),'uint8')
    for y in (5,10):a[y:y+3,:]=(*f(q),255);a[y,:]=(*f(q,.35),255);a[y+2,:]=(*f(q,-.35),255)
    for x in (2,10,18,26):a[1:16,x:x+4]=(*f(q,.08),255);a[1:16,x]=(*f(q,.4),255);a[1:16,x+3]=(*f(q,-.35),255);a[1,x:x+4]=(*f(q,.5),255)
    return rand(a,.45,(60,44,40))
def schild(q='#c8a070'):
    a=np.zeros((16,16,4),'uint8');a[0:16,7:9]=(*f(q,-.35),255);a[3:12,1:15]=(*f(q),255);a[3,1:15]=(*f(q,.4),255);a[10:12,1:15]=(*f(q,-.25),255)
    for y in (5,7):a[y,3:13]=(*f(q,-.45),255)
    return rand(a,.45,(60,44,40))
def busch(pal):return rand(krone(20,16,pal,seed=4,schopf=False))
def stein(q='#a8a4a0'):
    a=np.zeros((13,18,4),'uint8')
    for y in range(13):
        for x in range(18):
            if ((x-8.5)/9)**2+((y-7)/6.6)**2<=1:s=(x-5)**2/60+(y-3)**2/30;a[y,x]=(*f(q,.45 if s<.35 else .15 if s<1.2 else -.12 if s<2.8 else -.32),255)
    return rand(a)
def alles(name):
    if name=='gruen':
        g={'h':'#68c48a','m':'#45a56a','d':'#318e5a','g':'#3a9862'}
        return dict(baum=baum(32,36,OLIVE),apfel=baum(32,36,OLIVE,frucht='#e8473f',seed=2),tanne=baum(28,40,DUNKEL,spitz=1,schopf=False,seed=3),jung=baum(20,23,OLIVE,4,schopf=False,seed=5),eiche=baum(34,37,DUNKEL,seed=6),birke=baum(30,36,BIRKE,8,'#e4e0da',seed=7),busch=busch(OLIVE),stein=stein(),zaun=zaun('#b98a5c'),schild=schild(),
            gras=gras(g),grasvorn=grasvorn(g),weiss=blume(('#c9e8d8','#ffffff'),'#f0b090'),gelb=blume(('#d9785c','#f59a78'),'#ffe08a'))
    g={'h':'#ffffff','m':'#b9d6e6','d':'#86b0c8','g':'#a2c6da'}
    return dict(baum=baum(32,36,SCHNEE),apfel=baum(32,36,SCHNEE,seed=2),tanne=baum(28,40,SCHNEE,spitz=1,schopf=False,seed=3),jung=baum(20,23,SCHNEE,4,schopf=False,seed=5),busch=busch(SCHNEE),stein=stein('#b8c6d8'),zaun=zaun('#9c8878'),schild=schild(),gras=gras(g),grasvorn=grasvorn(g),weiss=blume(('#8fb4d8','#d8ecff'),'#fff0a0'),gelb=blume(('#7f9ad8','#b4c8f8'),'#ffffff'))
