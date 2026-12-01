"""Frontier Uros: the floating white cloak, lateral braids and forked thorn sling."""
from math import sin,pi
from PIL import Image,ImageDraw

OUT='#725d70'
SHADOW='#ab91a3'
DEEP='#927b90'
WHITE='#f5ebdc'
LIT='#fff4df'
SILVER='#d9c9cd'
SOFT='#e7dbd8'
RED='#a44656'
CRIMSON='#ca5b67'
DARKRED='#874b59'


class Paint:
    def __init__(self):
        self.im=Image.new('RGBA',(192,192))
        self.d=ImageDraw.Draw(self.im)
    def xy(self,pts):return [(round(2*x),round(2*y)) for x,y in pts]
    def poly(self,pts,col,edge=None):
        q=self.xy(pts);self.d.polygon(q,fill=col)
        if edge:self.d.line([*q,q[0]],fill=edge,width=2,joint='curve')
    def line(self,pts,col,w=1):self.d.line(self.xy(pts),fill=col,width=max(1,round(w*2)),joint='curve')
    def oval(self,box,col,edge=None):self.d.ellipse(tuple(round(i*2) for i in box),fill=col,outline=edge,width=2)
    def finish(self):return self.im.resize((96,96),Image.Resampling.BOX)


def grip(face,pose):
    lift={5:3,6:6,7:7,8:3,9:-1,10:-2,11:-5}.get(pose,0)
    if face=='down':return 36-lift*.43,51-lift*.4
    if face=='left':return 34-lift*.85,50-lift*.43
    if face=='right':return 59+lift*.70,49-lift*.43
    return 58+lift*.48,50-lift*.48


def braid(c,start,end,bend,front):
    ax,ay=start;bx,by=end;points=[]
    for i in range(13):
        t=i/12;points.append((ax+t*(bx-ax),ay+t*(by-ay)+sin(pi*t)*bend))
    c.line(points,'#9c8092' if front else '#947b90',5 if front else 4)
    c.line(points[1:-1],SILVER if front else '#bcacba',3.5)
    direction=1 if bx>ax else -1
    for i in range(1,11,2):
        x,y=points[i];xx,yy=points[min(i+2,12)]
        c.poly([(x-direction*.8,y),(x+direction, y-1.8),(xx,yy-1),(xx+direction*.8,yy+.4),(xx-direction*.7,yy+1.7),(x+direction, y+1.2)],
               SOFT if front else '#d5c1cb')
    x,y=points[-1];s=direction
    c.poly([(x-2*s,y-1),(x+1*s,y-2),(x+4*s,y),(x+6*s,y+4),(x+2*s,y+3),(x+3*s,y+6),(x-1*s,y+4),(x-3*s,y+1)],SILVER,OUT)
    c.line([(x,y),(x+3*s,y+2)],WHITE)


def body(face,pose):
    c=Paint(); back=face=='up';side=face in ('left','right');d=-1 if face=='left' else 1
    drift=[0,.3,-.8,-1.2,.8,1.3,2.2,-2,-1.3,.9,2.1,2.4][pose]
    sag=2.7 if pose==11 else 1 if pose==10 else 0
    dx=(-1.3 if face=='left' else .9 if face=='right' else -.3)*drift
    cx=48+dx;hy=24+sag+(.75 if pose in (1,4) else -.4 if pose in (2,8) else 0)
    breeze=(-1 if face=='left' else 1)*(1.6+drift)
    # Distant silk first. Both tails end in points, above the separate ground shadow.
    mantle=Paint()
    mantle.poly([(cx-10,34),(cx+7,32),(cx+17,40),(cx+22+breeze,50),(cx+30+breeze,60+sag),(cx+26+breeze,60),
            (cx+31+breeze,71),(cx+20+breeze,66),(cx+22+breeze,76),(cx+11,70),(cx+5,74),(cx-7,66),(cx-13,70),(cx-9,52)],SHADOW,OUT)
    mantle.poly([(cx-9,35),(cx+6,34),(cx+14,39),(cx+21+breeze,50),(cx+29+breeze,59),(cx+23,57),(cx+26+breeze,66),
            (cx+19,63),(cx+19,70),(cx+12,65),(cx+8,67),(cx-5,59)],SILVER)
    mantle.line([(cx+8,38),(cx+15,49),(cx+21+breeze,56)],WHITE,1.5)
    if face=='right':
        mantle.im=mantle.im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    c.im.alpha_composite(mantle.im)
    # The two braids leave the temples and float sideways; a side view separates them in depth.
    if side:
        braid(c,(cx+2,hy+2),(cx-d*(32+breeze*.2),hy+7+drift*1.2),-3,False)
        braid(c,(cx-d*4,hy+7),(cx-d*(37-breeze*.2),hy+23+drift),4,True)
    else:
        braid(c,(cx+7,hy+3),(cx+37,hy+9+drift),-4,not back)
        braid(c,(cx-6,hy+6),(cx-34,hy+19-drift),3.2,True)
    # Narrow torso and a floating skirt with an open, diagonal front and floating pointed feet.
    c.poly([(cx-9,36),(cx+3,33),(cx+10,37),(cx+9,48),(cx+8,52),(cx+15,62),(cx+16,69),
            (cx+11,66),(cx+13,77),(cx+5,71),(cx+2,79),(cx-3,73),(cx-7,82+sag),(cx-12,73),
            (cx-17,78),(cx-16,65),(cx-12,54),(cx-11,47)],SOFT,OUT)
    c.poly([(cx+4,38),(cx+9,38),(cx+7,51),(cx+14,64),(cx+12,69),(cx+9,66),(cx+10,73),
            (cx+4,68),(cx+1,74),(cx-3,69),(cx-7,78),(cx-8,68),(cx-3,59),(cx,54)],'#cbb5c0')
    c.poly([(cx-10,39),(cx-1,36),(cx+4,38),(cx+2,48),(cx-4,55),(cx-8,68),(cx-12,73),(cx-13,66),(cx-8,49)],WHITE)
    c.poly([(cx-8,70),(cx-5,73),(cx-7,84+sag),(cx-9,86),(cx-10,79)],'#c9b1bf',OUT)
    c.line([(cx-8,73),(cx-8,80)],WHITE)
    c.poly([(cx+4,67),(cx+8,69),(cx+8,76+sag),(cx+6,79),(cx+4,74)],'#d0b9c3',OUT)
    if not back:
        c.line([(cx-6,47),(cx+3,49),(cx+8,47)],'#b28f99',2)
        c.line([(cx-9,48),(cx-4,51),(cx+4,49),(cx+10,51)],'#e3c7bc',2)
        c.poly([(cx-6,50),(cx-1,51),(cx-3,54),(cx-7,56),(cx-8,54)],'#b99ca7',OUT)
        c.line([(cx-5,54),(cx-8,60),(cx-10,62),(cx-11,66)],'#ae91a0',1.5)
        c.line([(cx-3,54),(cx+1,60),(cx+3,65)],'#c1a5ae',1.5)
    # One hand holds the fork. The other draws its thread in the gold-shot windup.
    gx,gy=grip(face,pose);otherX=cx+(8 if face!='up' and face!='right' else -7)
    otherY=49-(5 if pose in (5,6,7) else 1 if pose==8 else 0)+sag*.2
    for sx,ex,ey in [(cx+(-8 if gx<cx else 8),gx,gy),(cx+(7 if otherX>cx else -7),otherX,otherY)]:
        c.poly([(sx-2,37+sag),(sx+3,37+sag),(sx+3,43),(ex+2,ey-2),(ex,ey+1),(ex-3,ey),(sx-3,43)],SILVER,OUT)
        c.poly([(sx-1,38+sag),(sx+1,38+sag),(sx+1,43),(ex+1,ey-3),(ex-1,ey-2)],WHITE)
        c.poly([(ex-2.7,ey-2),(ex+.2,ey-3),(ex+2.4,ey-1.5),(ex+2,ey+1.2),(ex,ey+3),(ex-.8,ey+1.7),(ex-2.4,ey+2)],RED,OUT)
    if back:
        c.poly([(cx-10,hy+3),(cx-8,hy-5),(cx-1,hy-10),(cx+7,hy-9),(cx+13,hy-4),(cx+13,hy+3),
                (cx+16,hy+8),(cx+13,hy+8),(cx+17,hy+16),(cx+9,hy+13),(cx+13,hy+21),(cx+6,hy+17),
                (cx+5,hy+21),(cx-1,hy+18),(cx-5,hy+22),(cx-7,hy+17),(cx-11,hy+19),(cx-10,hy+11),(cx-13,hy+12)],SOFT,OUT)
        c.poly([(cx-9,hy),(cx-5,hy-6),(cx+1,hy-8),(cx+6,hy-7),(cx+10,hy-4),(cx+10,hy+4),
                (cx+12,hy+8),(cx+8,hy+7),(cx+10,hy+14),(cx+4,hy+11),(cx+5,hy+15),(cx,hy+13),
                (cx-4,hy+17),(cx-6,hy+12),(cx-9,hy+14),(cx-8,hy+7)],WHITE)
        c.line([(cx+1,hy+1),(cx+3,hy+5),(cx+3,hy+8)],'#d8c3c9')
    else:
        if side:
            # A cheek and nose project from the leading edge. The far eye stays behind the blunt fringe.
            def pts(coords):return [(cx+d*x,hy+y) for x,y in coords]
            c.poly(pts([(-9,-5),(-2,-10),(7,-8),(12,-4),(13,2),(14,5),(16,6),(14,8),(14,10),(9,12),(2,13),(-5,12),(-8,7)]),'#f7e6d8',OUT)
            c.poly(pts([(6,4),(12,3.5),(11,6.6),(8,7.2),(6.5,6.2)]),CRIMSON,'#a25261')
            if pose in (1,10,11):c.line(pts([(6.8,5.1),(9,6.0),(12,4.8)]),'#96576b',1.5)
            c.poly(pts([(-13,1),(-12,-5),(-6,-11),(0,-13),(6,-12),(11,-9),(14,-4),(14,2),(12,4),(10,2),(7,3),(4,2),
                (4,6),(1,12),(-3,14),(-1,8),(-6,13),(-6,9),(-12,15),(-10,8),(-14,10)]),SOFT,OUT)
            c.poly(pts([(-12,0),(-9,-6),(-3,-10),(3,-11),(8,-10),(12,-6),(13,-2),(12,2),(10,1),(6,2),(3,1),
                (2,5),(-1,10),(-2,6),(-6,10),(-5,5),(-10,10),(-9,5)]),WHITE)
            c.line(pts([(-9,-3),(-5,-7),(1,-9),(5,-8)]),LIT,1.5)
            c.line(pts([(-8,0),(-7,4),(-9,9)]),'#cdb9c4')
            c.line(pts([(11,9.5),(13,9)]),'#c4949b')
        else:
            fx=cx+(d*3 if side else -1)
            c.poly([(fx-12,hy),(fx-9,hy-7),(fx-1,hy-9),(fx+7,hy-8),(fx+13,hy-2),
                    (fx+14,hy+5),(fx+12,hy+10),(fx+7,hy+13),(fx-1,hy+14),(fx-8,hy+13),
                    (fx-13,hy+10),(fx-15,hy+6)],'#f4dfd4',OUT)
            c.poly([(fx-12,hy+7),(fx-4,hy+9),(fx+6,hy+8),(fx+11,hy+5),(fx+11,hy+10),
                    (fx+6,hy+12),(fx-1,hy+13),(fx-8,hy+11)],'#fce9d8')
            eyes=[fx+d*5] if side else [fx-7,fx+4]
            for ex in eyes:
                if pose in (1,10,11):
                    c.line([(ex-2.5,hy+5.6),(ex,hy+6.3),(ex+2.6,hy+5)],'#9a5263',1.4)
                else:
                    c.poly([(ex-3.3,hy+3.6),(ex-.5,hy+4.5),(ex+3.2,hy+3.9),(ex+1.5,hy+6.5),(ex-.5,hy+7),(ex-2.7,hy+6)],CRIMSON,'#a04a58')
                    c.line([(ex-2,hy+4.3),(ex+2.5,hy+4.6)],'#e77c78')
            c.poly([(fx-15,hy+4),(fx-14,hy-2),(fx-11,hy-8),(fx-5,hy-12),(fx+3,hy-13),
                    (fx+10,hy-10),(fx+14,hy-6),(fx+15,hy),(fx+14,hy+6),(fx+16,hy+11),(fx+12,hy+9),
                    (fx+10,hy+12),(fx+10,hy+4),(fx+8,hy+3),(fx+6,hy+5),(fx+5,hy+2),
                    (fx+2,hy+3),(fx,hy+2),(fx-1,hy+5),(fx-3,hy+3),(fx-9,hy+3),(fx-11,hy+1),(fx-12,hy+8),(fx-15,hy+10)],WHITE,OUT)
            c.line([(fx-11,hy-3),(fx-7,hy-8),(fx-2,hy-10),(fx+4,hy-10)],LIT,2)
            c.line([(fx+4,hy-7),(fx+7,hy-4),(fx+8,hy+1)],'#d8c4ca')
    # The small three-point crown grows out of the white fringe, with ruby grooves at its base.
    cp=cx+(d*2 if side else 0);cy=hy-11
    c.poly([(cp-10,cy+2),(cp-9,cy-5),(cp-6,cy-2),(cp-3,cy-9),(cp,cy-4),
            (cp+3,cy-10),(cp+5,cy-4),(cp+9,cy-7),(cp+8,cy+1),(cp+2,cy),(cp-4,cy+1)],'#f2dfd7',OUT)
    c.line([(cp-8,cy),(cp-6,cy-1),(cp-3,cy-6)],'#c38791')
    c.line([(cp+2,cy-2),(cp+3,cy-6)],'#bf7887');c.line([(cp+5,cy-1),(cp+7,cy-3)],'#c9949a')
    return c.finish()


def weapon():
    c=Paint()
    # A long single stock bifurcates into two curved, thorn-covered arms.
    c.poly([(44,84),(42,83),(44,68),(44,57),(41,50),(35,43),(28,36),(23,24),(19,16),(17,11),
            (23,14),(28,21),(33,31),(36,35),(35,28),(32,19),(37,22),(41,31),(44,38),(46,41),
            (49,36),(52,23),(54,15),(52,8),(57,11),(60,17),(59,25),(57,32),(62,26),(66,17),
            (67,10),(66,5),(71,9),(74,16),(72,25),(67,33),(61,41),(56,46),(51,53),(50,62),(48,76)],'#d9c5cd',OUT)
    c.poly([(44,80),(46,65),(46,54),(42,46),(31,34),(24,22),(20,14),(25,17),(30,25),(36,35),
            (41,39),(46,44),(49,40),(54,30),(57,17),(55,11),(58,15),(58,24),(53,39),(51,44),
            (59,38),(66,29),(70,20),(69,11),(72,16),(70,24),(66,32),(57,43),(50,50),(48,55),(47,69)],WHITE)
    for pts in [[(35,40),(29,38),(23,39),(29,34)],[(30,33),(22,29),(19,24),(27,28)],
                [(41,49),(34,48),(30,49),(37,43)],[(61,37),(68,35),(73,30),(65,32)],[(56,43),(64,43),(68,40),(60,39)]]:
        c.poly(pts,SOFT,OUT);c.line([pts[0],pts[1]],WHITE)
    c.line([(46,74),(48,61),(48,55)],'#ae8499',1.6)
    c.poly([(45,62),(48,54),(50,53),(49,61),(46,65)],'#c28592')
    return c.finish()


def standin(face):
    tile=Image.new('RGBA',(96,96));w=weapon().resize((70,70),Image.Resampling.BOX)
    gx,gy=grip(face,0);x=round(gx-46*70/96);y=round(gy-64*70/96)
    if face in ('up','right'):tile.alpha_composite(w,(x,y))
    tile.alpha_composite(body(face,0))
    if face not in ('up','right'):tile.alpha_composite(w,(x,y))
    return tile.resize((80,80),Image.Resampling.BOX)


def sheet(dest):
    atlas=Image.new('RGBA',(12*96,5*96))
    for col in range(12):
        for row,f in enumerate(('down','left','right','up')):
            atlas.paste(body(f,col),(col*96,row*96))
    atlas.paste(weapon(),(0,4*96))
    atlas.save(dest/'journey-uros.webp',lossless=True,method=6)
