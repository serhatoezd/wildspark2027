"""Letzter Schritt nach feinfiguren.py und lauffein.py: macht das Laufen der Sparks sauber.
Kopf und Rücken sind in allen drei Bildern gleich, nur Beine und Schwanz bewegen sich, und die Beine wechseln sich ab.
Aufruf im Hauptordner: python3 werkzeug/laufruhe.py   (nur einmal auf frisch gebaute Laufbilder anwenden)"""
import numpy as np
from PIL import Image
V,H,S=0,1,2  # vorn, hinten, Seite nach links
class Blatt:
    def __init__(s,n):s.p=f'welt/pixel/{n}-lauf.webp';s.a=np.array(Image.open(s.p).convert('RGBA'));s.h,s.w=s.a.shape[0]//3,s.a.shape[1]//3
    def z(s,r,c):return s.a[r*s.h:r*s.h+s.h,c*s.w:c*s.w+s.w]
    def kopf(s,c,unten,rechts=99,dx=0):  # oberer Teil des stehenden Bildes in beide Schritte
        k=s.z(0,c)[:unten,:rechts].copy()
        for r in (1,2):s.z(r,c)[:unten,:rechts]=np.roll(k,dx,1)
    def male(s,r,c,x,y,farben,Z):
        for j,z in enumerate(Z):
            for i,f in enumerate(z):
                if f!=' ':s.z(r,c)[y+j,x+i]=(0,0,0,0) if f=='.' else (*farben[f],255)
    def fern(s,r,c,x,y,f=.82):  # abgewandtes Bein dunkler
        q=s.z(r,c)[y:,x];h=q[...,:3].sum(2)>200;q[h,:3]=(q[h,:3]*f).astype('uint8')
    def ab(s):Image.fromarray(s.a).save(s.p,lossless=True)
def tidrake():
    b=Blatt('tidrake');F={'k':(10,24,40),'b':(90,162,240),'d':(56,116,186)}
    for r in (1,2):b.z(r,H)[:]=b.z(0,H)
    A=['kbbbkkkbbbk','kbbbk.kbbbk','kbddk.kddbk','kkkkk.kkkkk'];L=['kbbbkkkbbbk','kdddk.kbbbk','.kkk..kddbk','......kkkkk']
    for r,Z in enumerate((A,L,[z[::-1] for z in L])):b.male(r,H,7,26,F,['.'+z+'.' for z in Z])
    b.fern(1,S,slice(12,17),26);b.fern(2,S,slice(4,11),25);b.ab()
def chompetal():
    b=Blatt('chompetal');b.kopf(H,13);b.kopf(H,17,21);b.kopf(S,12);b.kopf(S,17,21)
    b.z(2,H)[:]=b.z(1,H);q=b.z(2,H)[26:,11:22];q[:]=q[:,::-1].copy();b.ab()
def lunignis():
    b=Blatt('lunignis');F={'k':(20,8,12),'y':(255,190,32),'m':(253,240,222)}
    A=['kkm','yyk','yyk','yyk','mmm'];b.male(0,V,17,15,F,A);b.male(0,V,23,15,F,[z[::-1] for z in A])  # wach und ruhig
    b.kopf(V,21);b.kopf(H,25);b.kopf(S,19,24,-1);b.ab()
if __name__=='__main__':tidrake();chompetal();lunignis()
