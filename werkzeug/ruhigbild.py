"""Ruhige Vorderansichten für alles außerhalb des Kampfes (Team, Schild oben links, Starterwahl, Weltkarte, Entwicklung): welt/pixel/<id>-ruhig.webp.
Vorlagen: monster/lauf/tidrake.png, welt/bilder/chompetal-lauf.webp und lunignis-lauf.webp. Aufruf im Hauptordner: python3 werkzeug/ruhigbild.py"""
import numpy as np
from PIL import Image
from feinfiguren import raster,klein,tafel
import lauffein
H=62
def male(o,x,y,mitte,farben,Z):  # von Hand gemalte linke Gesichtshälfte, rechts gespiegelt
    for j,z in enumerate(Z):
        for i,f in enumerate(z):o[y+j,[x+i,2*mitte-x-i]]=(*farben[f],255)
def tidrake():
    lauffein.RUHIG={};ziel=lauffein.Image.Image.save;gebaut=[]
    lauffein.Image.Image.save=lambda i,*a,**k:gebaut.append(i.copy())
    try:lauffein.bau('tidrake')
    finally:lauffein.Image.Image.save=ziel
    i=gebaut[0];i=i.crop((0,0,i.width//3,i.height//3));o=np.array(i.crop(i.getbbox()))
    male(o,14,21,24,{'b':(90,162,240),'k':(8,22,36),'w':(253,253,253),'a':(214,124,48),'c':(248,238,190)},['bbbbbbbb','bbkkkkbb','bkwaakkb','bwwakwkb','bwwakkkb','bwwakkkb','bwwaakab','ccwaaabb']);return o
def feuer():
    q=raster('lunignis-lauf',3)[0][0];o=klein(q,H,tafel([q],28),[40,10,20])
    c=o.astype(int);o[(o[...,3]>0)&(c[...,2]>c[...,1]+60)&(c[...,2]>c[...,0]+15)&(np.arange(H)[:,None]<17)]=(255,214,96,255)
    male(o,12,28,21,{'m':(253,240,222),'k':(20,8,12),'y':(255,190,32),'o':(248,146,16),'w':(255,255,255)},['mkkmmmm','kyykkkm','kyyokkm','kyykwkm','myykkkm','mmyyymm','mmmmmmm'])
    o[36,[18,24]]=(20,8,12,255);o[37,19:24]=(20,8,12,255);return o  # leichtes Lächeln, damit er nicht traurig wirkt
def pflanze():q=raster('chompetal-lauf',3)[0][0];return klein(q,H,tafel([q],28),[18,44,30])
# Alle drei stehen auf einer gleich großen Fläche, damit ihre Punkte überall gleich groß erscheinen
if __name__=='__main__':
    for n,f in (('tidrake',tidrake),('chompetal',pflanze),('lunignis',feuer)):i=Image.fromarray(f());i=i.crop(i.getbbox());z=Image.new('RGBA',(54,66));z.paste(i,((54-i.width)//2,66-i.height));z.save(f'welt/pixel/{n}-ruhig.webp',lossless=True);print(n,i.size)
