"""Gabia's four field directions from her earth-spirit portrait."""
from PIL import Image, ImageOps
from worldtree_mistletoe import Brush

INK='#69504e'
HAIR_D='#765953'
HAIR='#9b746b'
HAIR_L='#b88b7c'
SKIN='#f5d5c1'
CREAM='#efdfc1'
GOLD='#c6a06a'
DARK='#584d50'


def shard(c,x,y,size=1):
    c.path([(x-2*size,y-2*size),(x+size,y-4*size),(x+2*size,y+size),(x-size,y+3*size)],'#8b746b',INK)
    c.line([(x-size,y-size),(x+size,y-2*size)],'#b09985',.7)


def crook(c,x,y,pose):
    n=-1 if pose==2 else 0
    c.line([(x-5,y+17),(x-2,y+7),(x+2,y+2),(x+5,y-5+n),(x+9,y-7+n),(x+10,y-11+n)],DARK,2.4)
    c.line([(x-4,y+14),(x-2,y+7),(x+3,y)],'#a28a76',.9)
    c.line([(x+5,y-5+n),(x+4,y-8+n),(x+5,y-11+n)],'#8b756b',1.5)
    shard(c,x+8,y-14+n,.73)


def eye(c,x,y,blink,wide=1):
    if blink:
        c.line([(x-3*wide,y),(x,y+1),(x+3*wide,y)],'#785656',1.3)
        return
    c.path([(x-3.3*wide,y-1),(x+3.6*wide,y-1.4),(x+2.4*wide,y+2.3),(x,y+3),(x-2.3*wide,y+2)],'#f4d8ce','#936c64')
    c.oval((x-.8*wide,y-1,x+2.2*wide,y+2.8),'#b87773')
    c.line([(x+.8*wide,y),(x+.6*wide,y+1.3)],'#754f54',.8)
    c.oval((x-.3*wide,y+1.9,x+.6*wide,y+2.7),'#ffe4b8')
    c.line([(x-3.4*wide,y-.4),(x-.7*wide,y-.7),(x+3.8*wide,y-1.7)],INK,1.55)


def robe(c,side,back,pose):
    c.path([(19,35),(15,39),(12,48),(11,55),(14,58),(22,55),(29,56),(36,58),(43,55),(47,57),(45,49),(43,41),(38,35)],'#6d5a57',INK)
    for x in ((20,30) if side else (21,34)):
        c.path([(x,49),(x+6,49),(x+6.5,55),(x+8,57),(x+6,59),(x-2,58),(x-2,56)],'#76615c',INK)
        c.line([(x-1,56),(x+4,56)],'#a78d77')
    if back:
        c.path([(22,37),(31,36),(39,38),(42,45),(44,53),(39,56),(32,53),(25,57),(20,53),(17,54),(20,46)],'#8b6f61',INK)
        c.line([(21,51),(26,53),(31,50),(39,53)],GOLD,1.5)
    else:
        c.path([(23,35),(32,34),(38,37),(40,41),(39,45),(43,53),(39,55),(34,54),(31,56),(26,53),(20,55),(17,52),(20,46)],CREAM,'#806a60')
        c.path([(24,38),(29,37),(29,47),(22,53),(18,52)],'#d3b99a')
        c.line([(29,39),(28,46),(21,52)],'#ac895e',1.2)
        c.line([(32,39),(32,47),(39,53)],'#b98e60',1.6)
        c.line([(23,52),(29,47),(35,54)],GOLD,1.4)
        c.line([(26,53),(30,50),(32,54)],'#aa8258')
        c.path([(22,34),(29,33),(39,34),(36,38),(29,41),(23,38)],'#d4ac75',INK)
        c.path([(25,35),(34,35),(30,38)],'#f5d7a2','#a17e5d')
        if not side:
            c.path([(38,37),(43,38),(44,41),(40,43),(36,40)],'#c4ab86',INK)
            for x in (39,41,43):c.line([(x,40),(x-1,44)],'#f0c98a',.8)
    if pose==2 and not back:
        c.path([(15,45),(18,41),(22,42),(22,46),(19,49),(15,48)],'#a69683',INK)
        c.oval((18,39,23,44),SKIN,INK)


def gabia(face,pose):
    c=Brush();side=face in ('left','right');back=face=='up'
    robe(c,side,back,pose)
    if back:crook(c,45,38,pose)
    # Broad slate locks continue below the jaw. The far side recedes in profile.
    c.path([(13,16),(17,10),(25,7),(35,8),(44,12),(48,19),(49,27),(47,34),(49,37),(45,37),(44,41),
            (41,38),(37,41),(33,38),(27,39),(23,43),(20,40),(18,43),(17,39),(13,40),(10,37),(9,33),(11,25)],HAIR_D,INK)
    if not back:
        jaw=[(14,22),(20,17),(32,15),(41,19),(44,26),(42,32),(38,36),(31,37.5),(23,37),(17,34),(13,31),(12,27)]
        if side:
            jaw=[(10,23),(16,18),(28,16),(35,19),(38,24),(37,30),(32,34),(25,36.5),
                 (18,36),(13,33),(10,32),(8,30),(9,28),(10,27)]
        c.path(jaw,SKIN,INK)
        cx=17 if side else 19
        c.oval((cx-2,29,cx+4,33),'#eab3a5')
        if not side:c.oval((35,28,42,32),'#ecb3a7')
        if side:
            eye(c,22.5,25.5,pose==1,1.04)
            c.line([(10.5,25.7),(12.1,25.5),(13.4,24.9)],INK,1)
            c.line([(14,32.5),(15.5,33.1),(17,32.4)],'#ad7b70',.9)
        else:
            eye(c,21,25.8,pose==1);eye(c,35.5,25.3,pose==1)
            c.line([(27,33.4),(28.6,34),(30,33.3)],'#ad7b70',.9)
    if back:
        c.path([(10,23),(13,16),(19,10),(26,9),(24,6),(24,3),(27,6),(32,7),(39,9),(45,13),(48,20),(47,24),
                (50,29),(47,28),(47,34),(43,39),(42,34),(38,38),(34,40),(34,37),(28,40),(22,38),(18,41),(16,37),(13,38),(11,35)],HAIR,INK)
        c.path([(12,24),(16,15),(23,11),(29,10),(23,15),(20,23),(18,29),(16,33),(13,34)],HAIR_L)
        c.line([(43,19),(45,24),(43,30),(39,34)],'#785a56',1.4)
        c.line([(27,32),(26,36),(22,38)],'#bb9080',.9)
    else:
        n=-2 if side else 0
        c.path([(9+n,24),(13+n,18),(14+n,13),(20+n,10),(25+n,8),(24+n,4),(27+n,6),(32+n,7),(38+n,8),(45+n,12),
                (48+n,18),(47+n,23),(50+n,29),(47+n,28),(48+n,34),(43+n,38),(42+n,34),(38+n,39),(35+n,40),
                (37+n,35),(40+n,29),(40+n,23),(37+n,20),(34+n,22),(34+n,19),(30+n,22),(25+n,23),
                (27+n,19),(22+n,22),(16+n,23),(18+n,20),(13+n,23)],HAIR,INK)
        c.path([(14+n,17),(18+n,12),(24+n,10),(30+n,9),(27+n,12),(22+n,15),(18+n,16)],'#c89d89')
        c.line([(23+n,11),(19+n,14),(17+n,17)],'#e7c9a7',1.15)
        c.line([(29+n,12),(26+n,15),(25+n,18)],'#b58b7e',1.05)
        c.line([(39+n,27),(40+n,31),(37+n,36)],'#b88d7d',1.2)
        c.line([(15+n,26),(13+n,31),(14+n,35),(16+n,37)],'#b88a7a')
    tx=40 if not side else 39
    for xx,yy,steps in [(tx,13,[(0,0),(2,1),(3,4),(2,4),(0,2)]),(tx+3,19,[(0,0),(2,1),(3,4),(1,3),(0,2)]),(tx+2,24,[(0,0),(2,1),(3,3),(1,3)])]:
        c.path([(xx+x,yy+y) for x,y in steps],'#887063','#6c5752')
    if not back:
        crook(c,42 if not side else 40,39,pose)
        c.oval((40 if not side else 38,42,45 if not side else 43,47),'#9b8b7c',INK)
        c.line([(41 if not side else 39,44),(43 if not side else 41,43)],'#c4ad92',.9)
    shard(c,7,14-(pose==2),.78);shard(c,10,7+(pose==2),.53)
    if back:shard(c,52,23-(pose==2),.64)
    im=c.im.resize((64,64),Image.Resampling.BOX)
    if face=='right':im=ImageOps.mirror(im)
    if pose==2:
        moved=Image.new('RGBA',(64,64));moved.alpha_composite(im,(0,-1));return moved
    return im
