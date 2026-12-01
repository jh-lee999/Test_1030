"""Field-scale poses from the Monathium twin-rotor drone and Crayon Tanker's original battle cast."""
from math import cos,sin,pi
from pathlib import Path
from PIL import Image,ImageOps
from worldtree_mistletoe import Brush

INK='#655560'
STEEL='#90a4a3'
SILVER='#ced3c3'
DARK='#6e7580'
LENS='#71c1c1'
CREAM='#e6d5bc'
PLUM='#865e84'
BELT='#d79b63'


def result(c,face):
    im=c.im.resize((64,64),Image.Resampling.BOX)
    return ImageOps.mirror(im) if face=='right' else im


def rotor(body,x,y,rx,ry,frame):
    c=Brush()
    c.oval((x-rx,y-ry+2,x+rx,y+ry+3),DARK,INK)
    c.oval((x-rx,y-ry,x+rx,y+ry),SILVER,INK)
    c.oval((x-rx+2.1,y-ry+1.5,x+rx-2.1,y+ry-1.1),(0,0,0,0),DARK)
    # The inner opening remains transparent between blades in all four directions.
    for i in range(3):
        a=(i/3+frame*.089)*2*pi
        dx=cos(a)*(rx-2.8);dy=sin(a)*(ry-1.8)
        c.path([(x-1,y),(x+dx*.43-dy*.35,y+dy*.4+dx*.08),(x+dx,y+dy),(x+dx*.52,y+dy*.54-.5),(x+1,y+.2)],'#a5b3aa',DARK)
    c.oval((x-2.2,y-1.5,x+2.2,y+1.8),'#b5c5b5',INK)
    c.line([(x-rx+2,y-1.5),(x-rx+4,y-ry+1.5),(x-rx*.4,y-ry+.2)],'#e7dec8',1)
    c.line([(x+rx*.6,y+ry),(x+rx-1,y+ry-1.6)],'#a98487',1)
    body.im.alpha_composite(c.im)


def drone(face,frame,spin=0):
    c=Brush();side=face in ('left','right');back=face=='up'
    y=1 if frame in (1,4,6) else -1 if frame==2 else 2 if frame==10 else 3 if frame==11 else 0
    tilt=-1 if frame in (2,5) else 1 if frame in (4,7) else 0
    if side:rotor(c,35,26+y,11,5,frame+1+spin*3)
    else:
        rotor(c,13,30+y+tilt,11,5,frame+spin*3)
        rotor(c,51,30+y-tilt,11,5,frame+1+spin*3)
    def path(points,col,edge=INK):c.path([(x,y+dy) for x,dy in points],col,edge)
    def line(points,col,w=1):c.line([(x,y+dy) for x,dy in points],col,w)
    def oval(x1,y1,x2,y2,col,edge=None):c.oval((x1,y1+y,x2,y2+y),col,edge)
    # Underslung twin emitters are seen from the front. The rear retains its fins and exhaust.
    for x in ((18,26) if side else (24,38)):
        barrelY=1 if (frame==7 and x<30) or (frame==8 and x>=30) else 0
        path([(x-2,35),(x+4,36),(x+5,41+barrelY),(x+2,46+barrelY),(x-2,45+barrelY),(x-3,42+barrelY)],'#818689')
        if not back:
            oval(x-2,40+barrelY,x+4,44+barrelY,'#74727b',INK)
            line([(x-.6,41.6+barrelY),(x+1,42.1+barrelY)],'#a4c3b6' if frame in (6,7,8) else '#577377',1.2)
    if side:
        path([(14,38),(14,31),(19,23),(28,19),(38,20),(46,24),(48,31),(44,38),(35,41),(21,42)],STEEL)
        path([(16,29),(21,23),(28,20),(36,21),(39,24),(32,25),(27,29),(19,30)],SILVER)
        path([(14,32),(18,29),(26,29),(29,32),(27,38),(21,40),(15,39)],'#767985')
        oval(16,32,23,37,'#586e75',INK);oval(17,32,21,35,LENS);oval(18,32,19,33,'#dbebd3')
        path([(35,22),(39,18),(42,15),(45,14),(48,16),(47,19),(43,23)],'#9dafac')
        line([(41,19),(44,17),(46,17)],'#7dc7c1',1.7)
        rotor(c,43,34+y-tilt,13,6,frame+spin*3)
        line([(18,37),(23,37.5),(25,36.5)],'#b7ab9d')
    else:
        path([(17,34),(18,28),(22,23),(25,18),(34,16),(41,18),(45,24),(47,32),(45,38),(37,41),(25,41),(19,38)],STEEL)
        path([(20,28),(25,21),(30,18),(37,18),(41,21),(41,25),(34,27),(28,29)],SILVER)
        path([(37,19),(39,13),(42,10),(46,10),(48,13),(47,16),(43,21)],'#a7b7b0')
        line([(40,15),(41,12),(44,11),(46,12)],'#dce0ca',1.4)
        line([(40,17),(45,18)],'#69bbbd',2)
        if back:
            path([(22,26),(27,25),(32,27),(38,25),(43,27),(44,33),(39,37),(31,38),(22,35)],'#909e9c')
            for x in (26,30,34):line([(x,29),(x+2,31),(x+1,33)],'#6c7780',1.4)
            line([(24,37),(30,38),(38,37)],'#c78f93',1.5)
        else:
            path([(20,30),(24,27),(38,27),(42,29),(41,35),(37,38),(25,38),(20,35)],'#797b84')
            path([(22,30),(26,29),(37,29),(40,31),(39,35),(35,37),(26,36),(22,34)],'#53686e')
            oval(25,30,30,34.9,'#74c9c6',INK);oval(26,30.2,28,32.2,'#d7ece0')
            oval(33,30,37,34,'#83cac1');oval(34,30,35.5,31.2,'#e1edcf')
            line([(21,37),(25,38.5),(37,38.5),(41,36.7)],'#c99b93',1.1)
        line([(22,25),(24,23),(26,24)],'#a58c88')
    if frame in (5,6,7,8):
        x=16 if side else 31
        line([(x-1,28),(x+1,27.5)],'#f3d276' if frame in (6,8) else '#c6e0bd',2)
    if frame==10:line([(25,24),(28,26),(25,28),(29,30)],'#f8deb6',1.5)
    return result(c,face)


def guard(face,frame):
    c=Brush();side=face in ('left','right');back=face=='up'
    crouch=2 if frame in (5,6) else -1 if frame==7 else 3 if frame==11 else 0
    stride={2:-2,3:1,4:2,7:2,9:-1}.get(frame,0)
    cx=31+(1 if side and frame==10 else 0)
    for x,delta in [(22,stride),(40,-stride)]:
        c.line([(x,45+crouch),(x+delta*.4,50),(x+delta,56)],INK,1.8)
        c.line([(x+delta-1,56),(x+delta+2,56)],'#735d59',1.75)
    def shape(pts,col,edge=INK):c.path([(cx+x,y+crouch) for x,y in pts],col,edge)
    def line(pts,col,w=1):c.line([(cx+x,y+crouch) for x,y in pts],col,w)
    def oval(a,b,d,e,fill,edge=None):c.oval((cx+a,b+crouch,cx+d,e+crouch),fill,edge)
    for sig in (-1,1):
        xx=sig*(15 if side else 19);extend=4 if frame in (6,7) else 1
        oval(xx-2.4,35,xx+2.7,44,'#bb8168',INK)
        line([(xx,38),(xx+sig*extend,39),(xx+sig*extend,43)],'#cf9d78',1)
    wide=16 if side else 20
    shape([(-wide,23),(-wide+3,18),(-wide+10,15),(wide-5,15),(wide,19),(wide+1,24),(wide+1,44),(wide-2,48),(wide-10,50),(-wide+7,50),(-wide+1,47)],'#c7b2aa')
    shape([(-wide+1,24),(-wide+7,19),(3,18),(wide-5,20),(wide-4,31),(wide-6,45),(-wide+3,46)],CREAM,None)
    shape([(-wide,34),(-wide+7,35),(3,35),(wide,32),(wide,46),(wide-7,49),(-wide+6,50),(-wide,47)],BELT)
    shape([(-wide+1,44),(-wide+7,45),(4,44),(wide,41),(wide,46),(wide-7,48),(-wide+7,49),(-wide+1,47)],'#817d94',None)
    # Large diamonds remain readable at field size, including the side facing away from the shield.
    for x in range(-wide+1,wide-3,8):
        shape([(x,43),(x+4,36.5),(x+8,42),(x+6,45),(x+4,40.5),(x+1.4,46)],'#a16c5e','#8d6a60')
        shape([(x+2.3,46),(x+4,42),(x+6.3,45.3)],'#6aa0a0',None)
    shape([(-wide-1,22),(-wide+2,16),(-11,12),(-5,9),(5,8),(12,11),(wide-2,16),(wide+1,21),(wide,24),(wide-7,25),(1,25),(-11,24)],PLUM)
    shape([(-wide+2,21),(-wide+6,16),(-6,11),(0,10),(-2,13),(-8,17),(-11,22)],'#a57994',None)
    shape([(6,9.7),(12,12),(wide-1,18),(wide,22),(wide-7,24),(5,24),(8,19)],'#735378',None)
    line([(-wide+1,22),(-12,23),(1,24),(10,23.4),(wide-1,22)],'#b69ba2',1.2)
    if not back:
        ex=-5 if side else 0
        for x in ([ex-4] if side else [-7,7]):
            if frame==1:line([(x-1.5,29.5),(x,30),(x+1,29.5)],INK,1)
            else:oval(x-1.4,28,x+1.3,30.8,'#eee2ca',INK)
            line([(x-1.6,26.4),(x+.7,26.5)],'#927777',1)
        line([(ex-2,31),(ex-.6,30.5),(ex+1,32),(ex+2.2,31)],'#8e6f71',.9)
        ox=(-12 if side else 0)-(3 if side and frame in (6,7) else 0);oy=-5 if frame in (5,6,7) else -1 if frame==8 else 0
        shape([(ox-4.5,35+oy),(ox-1,33.8+oy),(ox+4,34.2+oy),(ox+5.2,36+oy),(ox+4,42+oy),(ox+1,44+oy),(ox-3,42+oy),(ox-4.4,39.3+oy)],'#899398')
        line([(ox-3,35.8+oy),(ox,35+oy),(ox+3.2,35.5+oy)],'#bdc1b6',1)
        line([(ox-.8,37.5+oy),(ox+.3,39.2+oy),(ox+1.6,37.2+oy)],'#697c81',1)
    else:
        line([(-2,27),(-2,32)],'#ae9794',1.2)
        line([(-5,37),(0,38),(4,36)],'#e4c28e',1)
    if frame==10:line([(-9,32),(-6,31),(-7,33)],'#efce9f')
    return result(c,face)


if __name__=='__main__':
    atlas=Image.new('RGBA',(12*64,16*64))
    for i,paint in enumerate((drone,guard)):
        for d,face in enumerate(('down','left','right','up')):
            for frame in range(12):atlas.paste(paint(face,frame),(frame*64,(i*4+d)*64))
    for spin in (1,2):
        for d,face in enumerate(('down','left','right','up')):
            for frame in range(12):
                atlas.paste(drone(face,frame,spin),(64*frame,64*(4+4*spin+d)))
    atlas.save(Path(__file__).resolve().parents[1]/'assets/worldtree-elias/journey-patrols.webp',lossless=True,method=6)
