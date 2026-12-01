"""Naia and Ifrit at Butter's native 64-pixel scale, with their dialogue gestures."""
from PIL import Image, ImageOps
from worldtree_mistletoe import Brush

LINE='#725a5c'
SKIN='#fae0ce'
BLUE='#c6dce8'
BLUE_LIGHT='#e3edef'
BLUE_DARK='#96abc7'
TEAL='#7abcc5'
SOOT='#703f43'
HOT='#f2a74f'
GOLD='#f6cd65'


def finish(c,face):
    im=c.im.resize((64,64),Image.Resampling.BOX)
    return ImageOps.mirror(im) if face=='right' else im


def flower(c,x,y,scale=1):
    def s(a):return a*scale
    for a,b in [(0,-2.6),(2.5,-1),(1.5,2),(-1.6,2),(-2.6,-.9)]:
        c.oval((x+s(a-1.6),y+s(b-1.8),x+s(a+1.6),y+s(b+1.8)),'#f2d370','#94774f')
    c.oval((x-s(1.2),y-s(1.2),x+s(1.4),y+s(1.4)),'#bf924f')


def braid(c,x,y,side,sway=0):
    for i in range(4):
        xx=x+side*(1.5*i)+sway*i/3;yy=y+i*3.5;w=4.6-i*.65
        c.path([(xx-w,yy),(xx-w+.8,yy-2),(xx-.6,yy-3),(xx+w,yy-1.5),(xx+w+.4,yy+.2),(xx+1,yy+3.1),(xx-.8,yy+3.5)],'#c3bdde',LINE)
        c.path([(xx-w+1,yy),(xx-1,yy-2),(xx+1,yy-1.5),(xx+2,yy-.5),(xx-.8,yy+2)],BLUE_LIGHT)
    xx=x+side*5.4+sway;yy=y+13
    c.line([(xx-1.6,yy-.8),(xx+1.7,yy-.2)],'#d4ae64',1.7)
    c.path([(xx,yy),(xx+2,yy+.6),(xx+side+1.4,yy+3.7),(xx+side*.7-1,yy+4)],'#e4bb8a',LINE)


def naia_eye(c,x,y,blink,scale=1):
    if blink:
        c.line([(x-3.8*scale,y),(x-.3*scale,y+1.3),(x+2.8*scale,y+.15)],LINE,1.35)
        return
    c.oval((x-3.1*scale,y-1.4,x+2.65*scale,y+3.15),'#f5efdf','#a07e7d')
    c.oval((x-2.3*scale,y-.9,x+1.65*scale,y+3),'#82bab5')
    c.line([(x-1.35*scale,y-.6),(x-1.35*scale,y+.6)],'#526e79',1.2)
    c.oval((x-.15*scale,y+.8,x+1.25*scale,y+2.1),'#c9f0d8')
    c.line([(x-4.1*scale,y-.8),(x-3.1*scale,y-1.7),(x+.4*scale,y-1.35),(x+3.15*scale,y-.45)],'#635863',1.55)


def naia(face,pose):
    c=Brush();back=face=='up';side=face in ('left','right')
    c.oval((16,53,47,59),(79,69,68,35))
    for x in (26,35):
        c.path([(x,47),(x+4,47),(x+4,53),(x+3,56),(x-.7,56),(x-1.5,54)],SKIN,LINE)
        c.line([(x-.5,54),(x+2.5,54.8)],'#c3ac9d')
    # The pale-blue dress is cut in petals. Its waist separates it from the hair and the waves.
    c.path([(25,34),(39,34),(39,38),(38,42),(41,45),(44,49),(41,51),(37,50),(34,53),(30,51),(27,53),(24,50),(20,51),(19,49),(23,43),(25,41)],'#abd1db',LINE)
    c.path([(25,42),(28,43),(25,49),(23,48),(21,49)],'#d9e8e8')
    c.path([(34,44),(36,42),(39,46),(40,49),(37,48),(35,51)],'#82adbf')
    c.line([(24,41),(30,42),(36,41),(39,40)],'#738a9b',1.3)
    if not back:flower(c,31 if not side else 26,37,.52)
    sway=-1 if pose==2 else .55 if pose==3 else 0
    # The far braid runs behind her ear. In profile only its end peeks below the hat.
    if side:braid(c,35,30,1,sway)
    else:
        braid(c,18,30,-1,-sway)
        braid(c,44,30,1,sway)
    c.path([(15,29),(15,23),(18,17),(23,14),(31,12),(39,14),(46,20),(49,26),(48,33),(44,37),(40,36),(36,39),(29,38),(25,36),(20,36),(17,38)],BLUE,LINE)
    if back:
        c.path([(16,25),(21,22),(25,24),(28,28),(35,30),(42,28),(48,24),(47,32),(43,36),(39,34),(36,37),(31,35),(29,37),(23,34),(19,35)],BLUE_DARK)
        c.path([(18,24),(22,21),(32,22),(38,24),(44,23),(41,26),(34,28),(28,27),(23,24)],BLUE_LIGHT)
        braid(c,18,32,-1,-sway);braid(c,44,32,1,sway)
    else:
        cx=27 if side else 31
        c.path([(cx-14,23),(cx-8,19),(cx+9,19),(cx+14,24),(cx+13,30),(cx+9,34.6),(cx+3,36.2),(cx-5,36.2),(cx-11,33.7),(cx-15,30.5)],SKIN,LINE)
        c.oval((cx-11,30,cx-6.8,32.3),'#edb3aa');c.oval((cx+6,30,cx+10.3,32.3),'#edb3aa')
        if side:
            naia_eye(c,cx-6,28,pose==1);c.line([(15.8,28.5),(16.2,28.2)],LINE,1.5)
            c.line([(cx-7,33),(cx-5.7,33.7),(cx-4.2,33)],'#af7e82')
        else:
            naia_eye(c,cx-6.8,28.8,pose==1);naia_eye(c,cx+6.5,28.3,pose==1,.94)
            c.line([(cx-1.8,33.1),(cx-.4,33.9),(cx+1,32.8),(cx+2.4,33.2)],'#af7e82')
        c.path([(15,25),(18,19),(25,16),(37,16),(43,20),(47,25),(45,31),(42,34),(39,34.8),(40,31),(40,27),(37,24),(35,25.5),(32,26),(33,22.5),(29,25),(25,26),(23,25),(26,21.5),(22,24),(18,25.5)],BLUE,LINE)
        c.line([(20,20.8),(25,18.6),(31,18.1)],BLUE_LIGHT,1.6)
        c.path([(43,24),(47,24),(48,28),(46,32),(42.5,35),(40,35.5),(43,31)],'#b1c6da',LINE)
        if side:braid(c,42,32,1,sway)
        # One hand rests near her mouth. When she clears the mist the other hand points across the lake.
        if pose==3:
            c.path([(27,39),(24,43),(19,45),(14,42),(11,39),(8,39),(7,37),(13,37),(18,41),(22,39),(23,37)],SKIN,LINE)
            c.line([(10,36.8),(15,37.4)],SKIN,1.3)
        elif pose==2:
            c.path([(36,39),(40,40),(43,36),(42,34),(44,32),(47,34),(46,38),(43,43),(39,45),(36,44)],SKIN,LINE)
        else:
            c.path([(24,41),(27,39),(25,35.5),(25,33.5),(24,32),(22,32.5),(21.6,35),(22.1,38),(21,40)],SKIN,LINE)
    # A single folded felt brim, deeper on the left; the flower belongs to the same side in every view.
    c.path([(4,17),(5,12),(9,8),(14,6),(18,6),(20,9),(20,12),(26,9),(32,7),(38,7),(43,9),(47,13),(50,15),(58,15),(61,16),(59,19),(52,22),(43,23.5),(34,22),(25,19.8),(18,19),(13,20.5),(7,21)],'#c19d9b',LINE)
    c.path([(6,16),(7,12),(12,8),(16,7.5),(18,9),(17,13),(13,17),(9,19),(7,19)],'#d3afac')
    c.path([(18,16),(24,11),(30,8.5),(36,8),(42,10),(46,14),(42,15.3),(35,15),(28,14.5),(23,16.5)],'#d5b4a5')
    c.path([(16,18),(21,16),(30,14),(37,15),(45,17),(53,17),(57,16),(54,19),(46,20),(36,18),(28,16.7),(20,18.8)],'#9c7c82')
    c.line([(5.7,18),(8.4,19.7),(13,19.2),(18,17.8)],'#efd1b2',1)
    fx=23 if back else 38 if side else 42
    if face!='right':
        c.path([(fx,15),(fx+2,11),(fx+4,9),(fx+4,12),(fx+2,15)],'#a9ad72','#817758');flower(c,fx,15,.64)
    else:c.oval((42,13,45,15),'#d5bd78')
    return finish(c,face)


def horn(c,x,y,sign,near=True):
    def at(pts):return [(x+sign*a,y+b) for a,b in pts]
    c.path(at([(-4,2),(-6,-2),(-7,-7),(-6,-13),(-3,-17),(0,-19),(1,-18),(-1,-15),(-1,-11),(1,-7),(4,-4),(5,-1),(2,2)]),'#d78744' if near else '#b97648',SOOT)
    c.path(at([(-5,-2),(-6,-7),(-5,-12),(-2,-16),(0,-17),(-2,-13),(-3,-9),(-2,-6),(1,-3),(1,-1)]),'#edb65c' if near else '#d79a50')
    for pts in [[(-6,-5),(-3,-6),(0,-6)],[(-6,-10),(-3,-11),(-1,-11)],[(-4,-14),(-2,-15),(0,-15)]]:
        c.line(at(pts),'#aa6743',.9)


def ifrit_eye(c,x,y,closed=False,scale=1):
    if closed:c.line([(x-3*scale,y),(x-.7*scale,y+.9),(x+3*scale,y-.2)],'#efba71',1.4);return
    c.path([(x-3.7*scale,y-1.5),(x+3*scale,y-1.1),(x+2*scale,y+2),(x+.3*scale,y+3.1),(x-1.8*scale,y+2)],'#f4bf59','#874748')
    c.oval((x-.1*scale,y-.5,x+1.5*scale,y+1.5),'#fff0a2')
    c.line([(x-4.3*scale,y-1.8),(x-1.1*scale,y-1.4),(x+3.4*scale,y-2)],SOOT,1.75)


def ifrit(face,pose):
    c=Brush();side=face in ('left','right');back=face=='up';wave=1 if pose in (2,3) else 0
    c.oval((15,53,48,59),(78,53,57,43))
    for x,sign in [(25,-1),(36,1)]:
        c.path([(x-2,45),(x+3,45),(x+5,49),(x+4,54),(x+sign*7,55),(x+sign*7,57),(x-2,57),(x-4,54),(x-4,50)],'#b86542',SOOT)
        c.path([(x-2,47),(x+2,46),(x+4,50),(x+1,50),(x+1,54),(x-1,53),(x-1,50),(x-3,51)],'#e99c45')
        c.line([(x-3,55),(x,55.5),(x+2,55)],GOLD,1.2)
    c.path([(25,34),(32,33),(39,34),(43,37),(40,42),(38,48),(33,50),(29,48),(24,49),(22,44),(21,39)],'#c57946',SOOT)
    c.path([(25,35),(31,35),(37,35),(39,38),(37,43),(35,46),(31,47),(27,45),(26,42),(23,40)],HOT,'#9d5f44')
    if back:c.line([(26,39),(31,41),(37,39),(35,43),(30,45)],'#d38a46',1.5)
    else:
        xx=29 if side else 31
        c.path([(xx,36),(xx+4.4,40.2),(xx,45),(xx-4,40.4)],'#f1bf64','#955645')
        c.path([(xx,38),(xx+2.3,40.5),(xx,43.1),(xx-2.2,40.4)],'#c45b43')
        c.line([(xx-4.5,43),(xx-.2,46),(xx+4.4,42.8)],'#f4bd63',1)
    for x,sign in [(23,-1),(40,1)]:
        raised=pose==3 and (sign==-1 if side else sign==1) or pose==2 and sign==-1
        endx=x+sign*(8 if raised else 3);endy=40 if raised else 45
        c.path([(x-3,35),(x+2,34),(x+4,36),(x+2.7,40),(endx+2,endy-2),(endx+3,endy),(endx+1,endy+3),(endx-2,endy+3),(x-4,40)],'#c57743',SOOT)
        c.path([(x-4,36),(x-2,33),(x+1,32),(x+4,34),(x+5,37),(x+2,38),(x,37),(x-2,38)],'#dd9b4f','#985b42')
        c.line([(x-2,35),(x,34),(x+2,35)],'#f5c869',1.4)
        c.line([(endx-1,endy-1),(endx+2,endy)],'#e7a754',1.1)
    # Flame crown leans as a single mass. The two curled, ringed horns are distinct from its points.
    if side:horn(c,34,25,1,False)
    c.path([(14,29),(14,21),(17,16),(19,14),(19,8),(22,10),(24,13),(29,11),(32,8),(35,4),(40,5-wave),(44,2+wave),(47,5),(48,10),(46,14),(49,13),(50,17),(49,24),(45,31),(41,34),(23,35),(17,33)],'#d77b45',SOOT)
    c.path([(16,23),(18,17),(22,15),(25,16),(28,13),(33,11),(36,7),(41,8-wave),(45,5+wave),(45,11),(43,14),(38,15),(36,19),(32,20),(30,23),(26,21),(24,23),(19,23)],'#ec9b49')
    c.path([(22,21),(25,18),(28,20),(31,15),(35,15),(37,11),(40,10),(39,14),(37,17),(34,19),(32,22),(28,24),(26,22)],'#f5bb55')
    if not back:
        xx=27 if side else 31
        c.path([(xx-13,23),(xx-8,22),(xx-3,24),(xx+1,22),(xx+5,23),(xx+10,21),(xx+14,23),(xx+14,28),(xx+12,32),(xx+8,35),(xx+2,36.5),(xx-5,36.4),(xx-11,34),(xx-14,31)],'#a85b42',SOOT)
        c.path([(xx-11,28),(xx-7,31),(xx,32),(xx+6,30),(xx+13,26),(xx+12,31),(xx+7,34),(xx,35),(xx-7,34)],'#b66947')
        if side:ifrit_eye(c,xx-5,27,pose==1);c.line([(xx-13,28),(xx-12,27.4)],SOOT,1.3)
        else:ifrit_eye(c,xx-7,27,pose==1);ifrit_eye(c,xx+6,26.5,pose==1)
        c.line([(xx-1.5,32),(xx+.3,33.1),(xx+2.3,31.8)],'#713e3e',1.2)
        if pose in (2,3):c.path([(xx-.7,32.8),(xx+2,32.5),(xx+1,34.7),(xx,34)],'#f5b164')
    else:
        c.path([(15,24),(19,21),(25,24),(30,22),(35,23),(41,19),(47,18),(47,26),(44,31),(42,34),(37,35),(33,33),(28,36),(24,33),(20,34),(18,29)],'#b66b46',SOOT)
        c.path([(19,24),(24,26),(30,24),(34,25),(41,22),(44,22),(40,27),(35,28),(32,31),(27,28),(23,30)],'#df8748')
    if side:horn(c,40,26,-1)
    else:
        horn(c,19,26,1);horn(c,45,23,-1)
    if not back:
        c.line([(28,21.5),(30,20),(32,21.5),(34,18.5)],'#ffcf63',1.25)
        c.line([(25 if side else 38,31.7),(26 if side else 39.1,30.2)],'#df8653',1)
    c.line([(24,34),(26,36),(28,35)],'#d38a4d',1.2)
    return finish(c,face)
