"""Mistletoe's four 64 px directions, based on the Noone dialogue portrait."""
from PIL import Image, ImageDraw, ImageOps

INK='#705552'
DARK='#68575c'
HAIR_SHADE='#778770'
HAIR='#9bae8d'
LIGHT='#b8c29c'
SKIN='#ffe1cc'
CHEEK='#edb3aa'


class Brush:
    # Draw rounded outlines on a two-pixel grid, then resolve only to the native cell.
    def __init__(self):
        self.im=Image.new('RGBA',(128,128))
        self.d=ImageDraw.Draw(self.im)

    def path(self,points,fill,edge=None):
        points=[(round(x*2),round(y*2)) for x,y in points]
        self.d.polygon(points,fill=fill)
        if edge:self.d.line([*points,points[0]],fill=edge,width=2,joint='curve')

    def line(self,points,color,width=1):
        self.d.line([(round(x*2),round(y*2)) for x,y in points],color,round(width*2),joint='curve')

    def oval(self,box,color,edge=None):
        self.d.ellipse(tuple(round(q*2) for q in box),fill=color,outline=edge,width=2)


def branch(c,x,y,flip=False,small=False):
    ratio=.52 if small else .94
    def shape(pts):
        return [(x+(-a if flip else a)*ratio,y+b*ratio) for a,b in pts]
    c.path(shape([(0,1),(-3,-2),(-4,-6),(-7,-10),(-8,-14),(-7,-13),(-5,-10),
                  (-5,-16),(-7,-20),(-7,-22),(-5,-21),(-3,-17),(-1,-20),(0,-21),
                  (0,-18),(-2,-15),(-1,-10),(-2,-7),(1,-4),(3,-1)]),'#765b5e',INK)
    c.line(shape([(-5,-17),(-4,-14),(-4,-9),(-2,-6)]),'#997a74')


def leaf(c,x,y,way):
    c.path([(x,y),(x+way*1.7,y-2.6),(x+way*5,y-4),(x+way*7,y-3.2),
            (x+way*5.5,y-.8),(x+way*2,y+.6)],'#a0b38b','#727f63')
    c.line([(x+way*2,y-.8),(x+way*5,y-2.4)],'#c0c49a')


def plait(c,x,y,lean,n=3):
    # Each overlap sits inside the contour of the one below, like the portrait.
    for i in range(n):
        a=x+(lean if i%2 else 0);b=y+i*3.1
        c.path([(a-2.1,b-.3),(a-.3,b-2),(a+2.4,b-1.2),(a+3.3,b+1.3),
                (a+.5,b+4),(a-2,b+2.5)],HAIR,HAIR_SHADE)
        c.line([(a-1,b),(a+.6,b+1.4),(a+1.6,b+2)],'#b8bf99')
    end=y+(n-1)*3.1+3.2
    c.oval((x-2,end,x+2.1,end+1.8),'#74616a')
    c.path([(x-.9,end+1.7),(x+1.6,end+1),(x+2.8,end+4.8),(x+.3,end+4.1),(x-1.4,end+5.9)],HAIR,HAIR_SHADE)


def shoes(c,side):
    for x,y in ([(25,54),(36,55)] if side else [(24,55),(36,55)]):
        c.path([(x-1,y-7),(x+3,y-7),(x+3,y-2),(x+2,y+1),(x-3,y+1),(x-4,y-.6),(x-3,y-2)],'#65595c',INK)
        c.line([(x-2,y),(x+.3,y)],'#a08472')


def cloak(c,side,back,pose):
    c.path([(21,34),(29,33),(39,33),(44,36),(43,40),(45,44),(47,49),
            (45,52),(41,52),(39,53.5),(34,52.4),(29,54),(24,52.5),(21,53),(17.7,51),
            (19,47),(18,44),(19,40)],'#4e464d',INK)
    c.path([(20,41),(26,39),(32,41),(38,38),(42,40),(41,45),(44,49.5),(39,50),
            (34,49),(31,51.4),(24,49.4),(20,50.8),(21,47)],'#61525a')
    if back:
        c.line([(27,45),(26,49),(24,50)],'#766268')
        c.line([(36,46),(37,49),(39,50)],'#736168')
        return
    c.path([(27,39),(32,38),(37,40),(36,46),(34,49.8),(29.5,51),(27,48.5)],'#797870',DARK)
    c.line([(31,41),(31,47.5),(32,49)],'#b2ad89')
    c.path([(19.5,37),(24,34),(30.5,36),(33,39),(37.5,35),(43,36),(44,40.5),
            (40,43),(34,40.5),(29,43),(23,43),(18,40.5)],'#62545b',DARK)
    c.line([(21,39.6),(26,41),(31.5,38.9)],'#87736f')
    c.line([(34.5,38.4),(38,40.4),(40,40)],'#8a746e')
    x=21.5 if side else 25
    if pose==2:
        c.path([(x-3,42),(x+1,40),(x+5.1,39),(x+8,40.2),(x+6.9,43.4),(x+2,45.3),(x-1.5,44.8)],'#71606a',INK)
        c.oval((x+5.4,38.4,x+9.5,41.6),'#f0c2ad',INK)
    else:
        c.path([(20,40),(23,40),(26,44.5),(25.5,47),(22.5,47.3),(20,45.3)],'#63555e',DARK)
        c.oval((22.8,45.4,26,48.2),'#ebc0ab',INK)
        if not side:c.oval((37.5,44,40.5,47),'#edc0ae',INK)


def eye(c,x,y,n,pose):
    if pose==1:
        c.line([(x,y+1),(x+1.8*n,y+2),(x+4.6*n,y+1.2)],'#774f54',1.2)
        return
    c.path([(x,y+.4),(x+6.3*n,y+.2),(x+5.8*n,y+2.7),(x+4*n,y+3.9),(x+1.8*n,y+3.7),
            (x+.7*n,y+2.5)],'#fff2df')
    c.oval((x+1.2*n,y+.2,x+4.8*n,y+3.7),'#944951')
    c.line([(x+1.9*n,y+3),(x+3.8*n,y+3)],'#d77b73',1.3)
    c.line([(x-.4*n,y+.3),(x+1.8*n,y-.4),(x+5.7*n,y-.3),(x+6.2*n,y)],'#593f48',1.8)
    c.line([(x+1.25*n,y+.7),(x+2*n,y+.6)],'#ffe6d2',.7)



def face_front(c,side,pose):
    if side:
        skin=[(16,24),(20,18),(32,17),(40,21),(43,26),(43,32),(39,37),(34,39.2),(27,40),
              (20,39.2),(15.4,37.8),(12.1,35.4),(11.2,32.5),(12.3,29.8),(15,28.2)]
        cheek_box=(12.7,31.9,21.4,37.2)
    else:
        skin=[(14,25),(19,19),(28,16),(38,17),(45,20),(49,25),(49,29.3),(51.1,32.1),
              (50.5,35.2),(47.2,37.8),(41.3,39.1),(35,39.2),(31,40.1),(25.2,39.1),(19,39.2),
              (14.3,37.3),(12.1,34.7),(11.8,31.7),(13,29)]
        cheek_box=(13.1,31.7,22.1,37.2)
    c.path(skin,'#ebc1b4',INK)
    c.path([(x+(31-x)*.045,y-1 if y>35 else y+.15) for x,y in skin],SKIN)
    c.oval(cheek_box,'#f3c3b5')
    if not side:c.oval((40,31.8,49.6,37.3),'#f1c0b2')
    c.line([(cheek_box[0]+1.3,35),(cheek_box[0]+3.3,35)],'#efaa9f')
    if side:
        eye(c,16.3,30.4,.70,pose);eye(c,26.5,30.4,1.04,pose)
        c.line([(20.2,35.7),(21.8,35.1),(23.5,35.7)],'#a1746e',1.2)
    else:
        eye(c,21,30.1,1.04,pose);eye(c,35.1,30.1,1.04,pose)
        c.line([(29.8,36.1),(31.5,35.5),(33.3,36)],'#a1746e',1.2)


def rear_hair(c,back):
    outline=[(12,31),(13,24),(16,19),(21,15),(27,12),(33,11),(39,12),(46,16),
             (50,21),(52,26),(51,31),(53,34),(51,38),(51.5,42),(49,47),(50,49),
             (46,49.8),(42,46.8),(38,49),(34,46),(31,49),(26,47),(21,50),(18,48),
             (15.2,49),(16,43.5),(13.5,44.8),(14,39.8),(11.6,38.2),(13.2,35.3)]
    c.path(outline,'#7e907b',INK)
    c.path([(14.5,29),(17,21),(23,16),(31,13.5),(38,14),(44,17),(49,23),(50,28.5),
            (48,33),(50,36),(48,39),(48.5,43),(46,46),(43.5,42),(40.2,45.4),(38.8,41),
            (35,45),(32,43),(29,46),(26,42),(22,46),(21,42),(17,44),(17.8,39),(15,40),
            (16,35.8),(13.6,34)],HAIR)
    if back:
        c.path([(19,22),(23,17.6),(29,15),(35,14.6),(39.8,16),(41.4,18),(36,17.7),
                (33,18.8),(27.4,18.8),(24.6,20.2),(22,20.3)],'#b2bc96')
        c.line([(37,20),(40.2,23),(41.3,26.4)],'#aab795',1.5)
        c.line([(18.4,34),(19.5,37.2),(18.6,40)],'#a6b393',1.5)
        c.line([(34.4,37),(33.6,40),(31.5,42.4)],'#869980',1.6)
        c.line([(42.4,34),(43.8,36.5),(43.2,40)],'#899a80',1.7)


def fringe(c,side):
    if side:
        pts=[(12.4,29.8),(13.4,23.7),(16.7,19),(21.5,15.3),(27.2,12.9),(31.6,13.1),
             (34.5,11.6),(39,13.3),(43.6,16.4),(46.8,20.4),(48.5,25.3),
             (51.7,27.7),(49.3,29.1),(46.4,28.2),(47.4,31.6),(43.8,30.8),(41.1,28.4),
             (39.1,32),(35,34.5),(34.2,32.8),(35.3,29),(33.7,25.5),(32.4,26.8),(28.4,27.2),
             (26,24.2),(25.1,26.4),(21.1,28),(21.7,25.6),(18.7,28.3),(15.5,28.8)]
    else:
        pts=[(11.8,30.4),(13.9,23),(17.2,18.8),(22.1,15.4),(27.4,12.8),(31.9,13),
             (34.3,11.8),(39.2,13),(44.3,16),(48.2,20.8),(50.3,25.5),(53,27.9),
             (50.8,29.1),(47.8,28.4),(48.6,31),(45.4,30.1),(41,27.4),(40.2,29.3),
             (37.1,27.9),(34.7,24.2),(34.4,22),(32.9,25.3),(30.8,27),(26.8,27.1),
             (27.8,24.7),(25.4,26.6),(22.5,28.1),(19.3,27.6),(18.3,31),(15.9,33.2),
             (16.2,30),(13.9,31.3)]
    c.path(pts,HAIR,INK)
    c.path([(16.3,22.8),(19.2,18.7),(23.7,16.2),(27.5,14.4),(30.5,14.3),(28.6,16),
            (25,16.7),(22,18.3),(20.3,19),(18.5,21.5)],'#bcc59e')
    c.path([(34.6,13.7),(38.5,14.4),(42,16.4),(44,19),(41.8,18.4),(39.2,16.5),(36.4,16)],'#b0be99')
    c.line([(32.6,17),(31.3,20.2),(29.7,22.5)],'#9aa98a',1.1)
    c.line([(39.7,21),(41.1,24),(43,26.1)],'#aeba96',1.3)
    c.line([(19.8,21),(17.4,23.5),(16.2,26)],'#b4bf98',1.1)


def companion(face,pose):
    back=face=='up';side=face in ('left','right')
    shoe=Brush();shoe.oval((18,53,46,57),(75,55,58,44));shoes(shoe,side)
    c=Brush()
    branch(c,38 if face=='left' else 45,25,True,face!='left')
    rear_hair(c,False);cloak(c,side,back,pose)
    sway=.8 if pose==2 else 0
    if back:
        rear_hair(c,True);plait(c,19+sway,34,1);plait(c,45+sway,33,-1)
        branch(c,46,25,True);leaf(c,26,15,-1);leaf(c,36,14,1)
    else:
        face_front(c,side,pose);fringe(c,side)
        plait(c,40.5+sway if side else 17+sway,33 if side else 32,1)
        if not side:plait(c,46+sway,32.3,-1)
        branch(c,41 if side else 19,24,side,face=='left')
        leaf(c,36.5 if side else 40.3,16.1,1)
        leaf(c,41 if side else 18.2,27.6,-1)
    if not back:
        # The arms cross in front of the cloak; only the small light hand is exposed.
        y=41 if pose==2 else 43
        cx=28 if side else 30
        c.path([(cx-9,y-2),(cx-5,y-1),(cx-.5,y+2),(cx+5,y+.2),(cx+7,y+2.5),
                (cx+2,y+6.1),(cx-2,y+6.8),(cx-7,y+4.2),(cx-10,y+.9)],'#64535b','#51464f')
        c.line([(cx-7.2,y+.3),(cx-2,y+3.9),(cx+1.8,y+3.8)],'#92776f',1.4)
        c.path([(cx+3,y+1),(cx+4.6,y-.8),(cx+7,y-1),(cx+8,y+.8),(cx+7,y+2.5),(cx+4.5,y+3)],'#ecbfa9','#795b5b')
        c.line([(cx+5.1,y+.2),(cx+7,y)],'#ffe0c1')
    c.path([(30.4,13.5),(30.1,10.6),(28.5,9.4),(30.8,9.6),(32.8,11.4),
            (34,8.9),(36.9,7.3),(35.9,9.6),(33.9,12.9)],'#adbb94','#7c896f')
    if face=='right':
        # The silhouette turns; the near, larger branch still belongs to her right.
        c.im=ImageOps.mirror(c.im)
    shift=1 if pose==1 else 0
    shoe.im.alpha_composite(c.im,(0,shift))
    cell=(64,64)
    resolved=Image.blend(shoe.im.resize(cell,Image.Resampling.BOX),shoe.im.resize(cell,Image.Resampling.LANCZOS),.30)
    resolved.putalpha(resolved.getchannel('A').point(lambda v:0 if v<=3 else v))
    return resolved
