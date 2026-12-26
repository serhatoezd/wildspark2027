"""Weltkarte in den Farben der Spielwelt: Die Form der Insel kommt aus dem gemalten Bild, alles andere wird Punkt für Punkt gerechnet. 3 Einheiten der Karte sind ein Punkt."""
import numpy as np, random
from PIL import Image
from scipy import ndimage as nd
from pixelwelt import f,rand,krone,baum,OLIVE,DUNKEL,BIRKE,SCHNEE
B,H=500,350
def insel(pfad):
    """Alles, was nicht zusammenhängendes Meer ist. Wolken in den Ecken und Boote zählen zum Meer."""
    a=np.asarray(Image.open(pfad).convert('RGB').resize((B,H),Image.LANCZOS)).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
    land=nd.binary_opening(~((b>r+38)&(b>g-10)),iterations=2);n,_=nd.label(land);gr=nd.sum(land,n,range(n.max()+1));m=np.zeros((H,B),bool)
    for i in range(1,n.max()+1):
        ys,xs=np.where(n==i)
        if gr[i]>1500 and not((xs.min()==0 or xs.max()==B-1)and gr[i]<8000):m|=n==i
    return nd.gaussian_filter(nd.binary_fill_holes(nd.binary_closing(m,iterations=5)|(((np.mgrid[:H,:B][1]-325)/24)**2+((np.mgrid[:H,:B][0]-33)/16)**2<1)).astype(float),1.6)>.5
def haus(dach,b=22,wand='#f4ecd8',zeichen=None,tuer='#8c4c34'):
    """Kleines Haus von vorne mit Dach, Fenstern und auf Wunsch einem Zeichen"""
    h=20;a=np.zeros((h,b,4),'uint8')
    def r(x,y,w,k,q):a[y:y+k,x:x+w]=(*f(q),255)
    r(2,11,b-4,9,wand);r(2,18,b-4,2,f_hex(wand,-.18));r(b-5,11,3,9,f_hex(wand,-.14))
    for y in range(12):
        e=max(0,3-y//2);r(e,y,b-2*e,1,f_hex(dach,.28 if y<2 else -.26 if y>9 else -.1 if y%3==2 else 0))
    m=b//2;r(m-2,14,4,6,tuer)
    for x in (4,b-7):r(x,13,3,3,'#6cb4e8')
    if zeichen=='plus':
        for y,s in enumerate(('..###..','..###..','#######','#######','..###..','..###..')):
            for x,c in enumerate(s):
                if c=='#':a[3+y,m-4+x]=(255,255,255,255)
    if zeichen=='ball':
        for y in range(-3,4):
            for x in range(-3,4):
                if x*x+y*y<11:a[6+y,m+x]=(*f('#ffd048' if y<0 else '#ffffff' if y else '#28304c'),255)
    return rand(a)
def f_hex(q,k):return '#%02x%02x%02x'%f(q,k)
def karte(pfad):
    z=random.Random(7);land=insel(pfad);Y,X=np.mgrid[:H,:B];im=np.zeros((H,B,3),'uint8')
    def setze(m,q):im[m]=f(q)
    def ell(x,y,a,b):return ((X-x)/a)**2+((Y-y)/b)**2<1
    ab=nd.distance_transform_edt(~land);tief=nd.distance_transform_edt(land)
    setze(~land,'#4c94ec');setze((ab>0)&(ab<=13),'#5ca4f4');setze((ab>0)&(ab<=6),'#84c4fc');setze((ab>0)&(ab<=2),'#e8f8ff')
    for _ in range(420): # kurze Wellenstriche
        x,y=z.randrange(B-9),z.randrange(H)
        if ab[y,x:x+9].min()>15:im[y,x:x+z.randint(4,8)]=f('#74b4f8' if z.random()>.35 else '#3f84dc')
    setze(land,'#efd694');setze(land&(tief<=1.5),'#c8a468');gr=land&(tief>6)
    setze(gr,'#73dead');kante=gr&~nd.binary_erosion(gr,iterations=1);setze(kante,'#4aa884')
    welle=nd.gaussian_filter(np.random.default_rng(3).random((H,B)),5)
    schnee=gr&(((X-300)/118)**2+((Y-52+welle*8-4)/62)**2<1)|gr&(X>205)&(X<440-(Y-20)*.24)&(Y<72+np.maximum(0,(X-300))*.35+welle*10-5)&(Y<118)
    schnee=nd.binary_opening(schnee,iterations=3);setze(schnee,'#eef4fc');setze(schnee&~nd.binary_erosion(schnee),'#b4cce4')
    fels=gr&(X>424)&(Y>118)&(Y<214+welle*10);setze(fels,'#c8a070');setze(fels&~nd.binary_erosion(fels),'#94704c')
    wueste=gr&~fels&(X>np.where(Y>302,356,392)+welle*14)&(Y>226+welle*20);setze(wueste,'#e8c484');setze(wueste&~nd.binary_erosion(wueste),'#b48c50') # im Südosten
    for q,m in (('#5cc498',gr&~schnee&~fels&~wueste),('#c89c5c',wueste),('#d4e0f0',schnee),('#b08858',fels)):
        ys,xs=np.where(nd.binary_erosion(m,iterations=3))
        for i in z.sample(range(len(ys)),min(len(ys)//60,900)):im[ys[i],xs[i]:xs[i]+2]=f(q)
    # Wege und Dorfplätze (Kartenmaße wie INSEL in karte.js)
    weg=np.zeros((H,B),bool)
    for x0,y0,x1,y1 in ((245,195,305,950),(180,195,560,250),(520,145,1130,205),(1070,145,1130,470),(245,422,1390,478),(870,422,930,660),(805,590,995,660),(1270,422,1330,775),(1075,722,1330,775),(1075,722,1130,905),(915,848,1390,905),(180,765,390,860),(245,895,430,950)):
        weg[y0//3:y1//3,x0//3:x1//3]=True
    weg=nd.gaussian_filter(weg.astype(float),1.5)>.5;weg&=land&(tief>3);eis=weg&(schnee|((X>207)&(Y<69)&(X<380)))
    setze(weg,'#efd694');setze(eis,'#cfdcf4');rnd=weg&~nd.binary_erosion(weg);setze(rnd&gr,'#cdaa68');setze(rnd&eis,'#a4b8dc')
    for x,y,a,b in ((403,549,66,34),(835,234,50,24)):
        x,y,a,b=x/3,y/3,a/3,b/3;setze(ell(x,y,a+2,b+2),'#c8a468' if x<200 else '#a4b8dc');setze(ell(x,y,a,b),'#5ca4f4');setze(ell(x-2,y-2,a*.6,b*.45),'#84c4fc')
    for x0,y0,x1,y1 in ((437,310,538,375),(655,314,775,380),(787,337,863,398),(690,515,740,580)): # Felder
        im[y0//3:y1//3,x0//3:x1//3]=f('#e8c05c');im[y0//3:y1//3:3,x0//3:x1//3]=f('#c49440');im[y1//3-1,x0//3:x1//3]=f('#94704c')
    ox,oy=1262/3,948/3;setze(ell(ox,oy,14,8)&gr,'#73dead');setze(ell(ox,oy,9,4.6)&gr,'#5ca4f4');gr=gr&~wueste
    bild=Image.fromarray(im).convert('RGBA');belegt=weg.copy()
    # Häuser: Mitte unten, Farbe des Dachs. Rot mit Plus heilt, Blau mit Ball ist der Ballladen.
    ROT,BLAU,ORANGE,STROH='#e83848','#3c7ce0','#f08c50','#e8bc50';DING=[]
    for x,y,q,n in ((208,195,STROH,0),(343,195,ROT,'plus'),(188,328,ORANGE,0),(657,145,'#a87450',0),(792,145,ROT,'plus'),(636,280,'#a87450',0),(508,420,STROH,0),(643,420,ROT,'plus'),(487,552,BLAU,'ball'),(663,552,STROH,0),(833,595,'#48b4c4',0),(967,595,ROT,'plus'),(798,728,BLAU,'ball'),(1212,552,BLAU,'ball'),(1233,418,ORANGE,0),(1367,418,ROT,'plus'),(208,795,ORANGE,0),(343,795,ROT,'plus'),(188,926,'#6c9cc8',0),(1032,845,'#48b4c4',0),(1167,845,ROT,'plus'),(1012,975,BLAU,'ball')):
        DING.append((x//3,y//3,haus(q,24 if n else 22,zeichen=n)))
    DING.append((1290//3,840//3,haus('#e8bc50',22)));DING.append((1402//3,840//3,haus(ROT,24,zeichen='plus')))
    a=np.zeros((20,34,4),'uint8') # Sonnentempel
    for y in range(20):
        w=int(5+y//4*3);a[y,17-w:17+w]=(*f('#d8a860' if y%4 else '#f4d494'),255)
    a[11:20,13:21]=(*f('#4c3018'),255);DING.append((1360//3,775//3,rand(a)))
    a=np.zeros((30,12,4),'uint8') # Leuchtturm
    for y in range(6,30):a[y,1+(y<16):11-(y<16)]=(*f('#e83848' if (y//5)%2 else '#f8f4ec'),255)
    a[1:6,3:9]=(*f('#ffd860'),255);a[0:2,2:10]=(*f('#c42c3c'),255);DING.append((835//3,752//3,rand(a)))
    a=np.zeros((22,30,4),'uint8') # Kristallhöhle
    for y in range(22):
        w=int(5+y*.48);a[y,15-w:15+w]=(*f('#8cc8ec' if y%5<3 else '#b8e4fc'),255)
    a[9:22,10:20]=(*f('#2c4c84'),255);a[7:9,12:18]=(*f('#2c4c84'),255);DING.append((1100//3,165//3,rand(a)))
    a=np.zeros((14,28,4),'uint8');a[4:14]=(*f('#a4754c'),255);a[4:14,::4]=(*f('#7c5438'),255);a[0:14,0:6]=a[0:14,22:28]=(*f('#c4c4cc'),255);DING.append((275//3,642//3,rand(a))) # Waldtor
    a=np.zeros((15,15,4),'uint8') # Windmühlenflügel
    for i in range(15):a[i,i]=a[i,14-i]=(*f('#fffaf0'),255);a[i,max(0,i-1)]=a[i,min(14,15-i)]=(*f('#e4d8bc'),255)
    muehle=(508//3-8,420//3-24,Image.fromarray(a))
    for x,y,i in DING:belegt[max(0,y-i.height+3):y+6,max(0,x-i.width//2-4):x+i.width//2+4]=True
    # Bäume: je Wald eine Fläche und eine Sorte
    B_={'o':baum(13,13,OLIVE,3,seed=2,schopf=False),'d':baum(12,16,DUNKEL,2,seed=3,spitz=1,schopf=False),'b':baum(11,14,BIRKE,3,q='#e8e4d8',seed=5,schopf=False),'s':baum(12,16,['#8cacc8','#b4cfe6','#dcebf8','#f4faff','#ffffff','#ffffff'],2,seed=3,spitz=1,schopf=False),'a':baum(13,13,OLIVE,3,seed=2,schopf=False,frucht='#f04c40'),'g':rand(krone(9,7,OLIVE,seed=4,schopf=False))}
    for art,x0,y0,x1,y1 in (('d',100,365,235,640),('o',130,665,165,740),('o',110,760,165,850),('a',125,110,165,185),('a',410,85,525,130),('g',540,90,610,115),('d',315,280,425,340),('o',320,345,420,410),('a',545,275,600,310),('d',640,270,750,305),('o',760,270,860,315),('o',880,280,1055,405),('s',840,55,1040,125),('s',900,205,1060,330),('s',1145,85,1310,290),('o',1235,165,1375,330),('d',1145,350,1190,410),('d',320,490,390,505),('d',320,580,430,640),('o',430,575,560,625),('b',560,500,615,580),('b',750,490,860,520),('d',750,570,790,620),('b',1000,490,1160,600),('o',1010,620,1250,690),('g',330,825,440,885),('b',1200,830,1330,940),('o',1335,760,1410,860),('d',1240,890,1300,950),('g',1000,790,1010,800),('o',610,880,740,925),('g',1350,690,1410,720)):
        w,k={'o':(33,26),'d':(30,27),'b':(30,30),'s':(32,29),'a':(36,30),'g':(33,27)}[art]
        for r,y in enumerate(range(y0,y1+1,k)):
            for x in range(x0+(r%2)*w//2,x1+1,w):
                x_,y_=x//3,(y+20)//3;i=B_[art];s=(slice(max(0,y_-4),y_+1),slice(max(0,x_-5),x_+6))
                if y_<H and x_<B and not belegt[s].any() and (gr[s]).all() and (art!='s' or schnee[y_,x_]) and (art=='s' or not schnee[y_,x_]) and not ell(134,183,26,15)[s].any() and not ell(278,78,20,12)[s].any() and not(im[y_,x_]==f('#e8c05c')).all():DING.append((x_,y_,i))
    for x,y,g in ((1355,580,12),(1350,612,9),(1385,612,10),(1365,662,15),(1320,352,11)): # Felsen
        DING.append((x//3,y//3,rand(krone(g,int(g*.75),['#7c7068','#948880','#aca098','#c4b8ac','#d8ccc0','#ece4d8'],seed=g,schopf=False))))
    for x,y,i in sorted(DING,key=lambda d:d[1]):
        w=i.width;s=Image.new('RGBA',(w,5));p=s.load() # fester Schatten nach rechts unten
        for v in range(5):
            for u in range(w):
                if ((u-w/2+.5)/(w/2))**2+((v-2)/2.6)**2<1:p[u,v]=(24,64,72,95)
        bild.alpha_composite(s,(x-w//2+2,min(H-5,y-2)));bild.alpha_composite(i,(x-w//2,y-i.height))
    bild.alpha_composite(muehle[2],muehle[:2])
    for x,y in ((600,775),(775,812)): # Boote
        a=np.zeros((9,17,4),'uint8');a[4:8,1:16]=(*f('#b87844'),255);a[4,:]=(*f('#e0a868'),255);a[8,3:14]=(*f('#8c5430'),255);a[0:4,7:9]=(*f('#8c5430'),255);bild.alpha_composite(rand(a),(x//3-8,y//3-8))
    return bild.convert('RGB')
if __name__=='__main__':
    import sys;karte(sys.argv[1]).resize((1500,1050),0).save(sys.argv[2])
