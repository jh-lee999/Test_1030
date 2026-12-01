"""Landscape sprites used by the current campaign, in native 96-pixel cells."""
from math import cos, sin, pi
from random import Random

MOSS=('#425d52','#5a7958','#78a16d','#a3bd80','#c5ce8e')
FRUIT=('#515f4d','#718959','#91aa65','#b0c17a','#d0cf90')
PINE=('#425e58','#5b7d67','#76a081','#a0b99a','#c2c9a2')
MIST=('#594d59','#776477','#987f91','#b3999b','#ceada2')
EARTH=('#5d554b','#887151','#a38a65','#cbb283')


def leaf(p,x,y,dx,dy,fill,edge=None):
    p.poly([(x,y),(x+dx*.24-dy*.20,y+dy*.24+dx*.20),(x+dx*.57-dy*.23,y+dy*.57+dx*.23),
            (x+dx,y+dy),(x+dx*.69+dy*.18,y+dy*.69-dx*.18),(x+dx*.34+dy*.19,y+dy*.34-dx*.19)],fill,edge)


def trunk(p,slant,width=1,scorch=False):
    pal=('#514653','#76606a','#9b7d78','#bea393') if scorch else EARTH
    profile=[(-21,83),(-14,80),(-8,75),(-5,67),(-5,57),(-11,49),(-17,45),(-20,40),(-17,40),
             (-9,44),(-5,46),(-4,42),(-7,32),(-4,33),(0,40),(2,43),(6,39),(10,30),(12,32),(11,41),
             (7,48),(11,47),(19,40),(23,40),(21,44),(15,50),(8,54),(6,61),(7,70),(9,76),
             (15,80),(22,82),(23,84),(16,84),(10,82),(13,86),(8,85),(3,82),(1,85),(-4,87),
             (-6,86),(-5,82),(-13,85),(-17,86),(-14,82),(-20,85)]
    def v(pts):
        return [(round(48+x*width+slant*(83-y)/43),y) for x,y in pts]
    p.oval((28,80,74,87),(48,60,46,48))
    p.poly(v(profile),pal[1],pal[0])
    p.poly(v([(-14,81),(-7,75),(-2,63),(-3,51),(-7,46),(-1,49),(2,55),(1,66),(-2,74),(-3,80)]),pal[2])
    p.line(v([(-15,83),(-8,79),(-4,72),(-2,65)]),pal[3])
    p.line(v([(16,82),(8,78),(4,73),(3,66),(5,59)]),pal[0])
    p.line(v([(-3,50),(1,52),(6,47),(11,44)]),pal[2])
    if not scorch:
        p.line(v([(-6,84),(-2,79),(-1,74)]),pal[3])
        p.poly(v([(3,65),(5,62),(6,65),(5,68),(3,69),(2,67)]),pal[0])


def blade_group(p,x,y,seed,pal,flip=False):
    rng=Random(seed);d=-1 if flip else 1
    for j in range(3):
        a=x+j*2*d;b=y+(j%2)
        p.poly([(a,b),(a+d,b-2),(a+3*d,b-3-rng.randrange(2)),(a+3*d,b-1),(a+d,b+1)],pal)


def broad(p,variant=0,fruit=False):
    pal=FRUIT if fruit else MOSS
    # A single crown silhouette, with a few holes right through to the branches.
    # The perimeter is drawn in lobes that overlap; small marks are restricted to the light side.
    cells=[
        [(-24,-1,10),(-17,-12,13),(-6,-20,14),(8,-23,12),(18,-14,13),(26,-4,11),(22,4,11),(10,7,12),(-4,7,12),(-16,8,10)],
        [(-24,4,9),(-20,-7,13),(-13,-17,15),(0,-22,15),(13,-18,12),(21,-9,11),(25,0,10),(13,5,15),(2,11,12),(-10,9,12)],
        [(-28,3,9),(-21,-7,12),(-9,-14,12),(1,-18,12),(11,-15,11),(21,-11,10),(27,-3,8),(17,4,10),(5,6,12),(-9,6,11)]
    ][variant%3]
    slants=[-3,4,-8];slant=slants[variant%3];trunk(p,slant,1 if variant!=2 else .85)
    cx=47+slant;cy=41+(variant==2)*5
    core=[(-26,1),(-24,-9),(-17,-18),(-7,-22),(2,-25),(14,-20),(24,-13),(28,-3),
          (23,6),(18,12),(8,13),(1,16),(-10,13),(-19,12)]
    p.poly([(cx+x,cy+y) for x,y in core],pal[1],pal[0])
    cells=cells+[(-6,-6,12),(7,-5,10)] if variant<2 else cells+[(-10,-3,10),(5,-2,10)]
    for index,(u,v,r) in enumerate(cells):
        rng=Random(500+index*9+variant*73);path=[]
        for i in range(22):
            angle=i*2*pi/22;j=r*(.88+.16*rng.random());dx=round(cos(angle)*j*1.12);dy=round(sin(angle)*j*.86)
            path.append((cx+u+dx,cy+v+dy))
        p.poly(path,pal[1],pal[0])
    # Interleaving fans carry the eye around the outside of the crown without outlining each lobe.
    for i,(u,v,r) in enumerate(cells):
        x=cx+u;y=cy+v
        pts=[(-.93,.10),(-.98,-.18),(-.74,-.32),(-.68,-.56),(-.37,-.66),(-.07,-.87),
             (.32,-.73),(.48,-.71),(.72,-.49),(.88,-.37),(.72,-.13),(.45,-.02),
             (.33,.21),(.15,.21),(-.07,.44),(-.22,.36),(-.44,.49),(-.52,.33),(-.74,.39)]
        p.poly([(round(x+a*r),round(y+b*r)) for a,b in pts],pal[2] if i not in (5,6) else pal[1])
        if i not in (5,6,7):
            p.poly([(x-r*.72,y-r*.20),(x-r*.56,y-r*.52),(x-r*.28,y-r*.51),(x-r*.08,y-r*.70),
                    (x+r*.20,y-r*.66),(x+r*.32,y-r*.46),(x+r*.02,y-r*.28),(x-r*.15,y-r*.29),
                    (x-r*.32,y-r*.12),(x-r*.47,y-r*.17),(x-r*.64,y-r*.03)],pal[3])
        if i in (1,3,8):blade_group(p,x-3,y-4,i,pal[4])
        if i in (2,6,7):blade_group(p,x+1,y+2,i+1,pal[0],True)
    for j,(x,y) in enumerate([(-18,7),(9,9),(25,-2)]):
        u=cx+x;v=cy+y
        p.line([(u,v),(u+2,v-2),(u+5,v-2)],pal[2])
    if fruit:
        for i,(u,v) in enumerate([(-22,4),(-7,10),(14,6),(23,-4)]):
            x=cx+u;y=cy+v;p.line([(x,y),(x+1,y-3),(x+3,y-4)],'#6a7351')
            p.poly([(x-3,y),(x-1,y-1),(x+1,y),(x+3,y-1),(x+4,y+1),(x+3,y+4),(x+1,y+6),(x-1,y+6),(x-3,y+4),(x-4,y+2)],'#d49777','#876c57')
            p.line([(x-2,y+1),(x,y+1)],'#f2c496')
            leaf(p,x+1,y-2,5,-2,pal[3])


def conifer(p,kind,tilt=0):
    pal=PINE if kind=='fir' else MIST
    trunk(p,-2+tilt,.68,kind!='fir')
    # Each bough attaches to the same slender stem instead of stacking regular triangular tiers.
    for idx,(yy,span) in enumerate([(60,25),(51,22),(42,18),(33,15),(26,10),(18,7)]):
        xx=47+round(tilt*(75-yy)/56);rise=12+span//5
        p.poly([(xx-2,yy-rise),(xx+2,yy-rise-2),(xx+5,yy-8),(xx+span*.57,yy-4),(xx+span,yy+1),
                (xx+span-2,yy+4),(xx+span*.64,yy+3),(xx+span*.76,yy+7),(xx+span*.42,yy+5),
                (xx+span*.34,yy+8),(xx+4,yy+5),(xx+1,yy+10),(xx-3,yy+7),(xx-7,yy+9),
                (xx-8,yy+5),(xx-span*.57,yy+7),(xx-span*.55,yy+4),(xx-span+1,yy+6),(xx-span,yy+3),
                (xx-span*.72,yy-2),(xx-span*.42,yy-3),(xx-4,yy-9)],pal[1],pal[0])
        p.poly([(xx-2,yy-rise+2),(xx+2,yy-rise+1),(xx+3,yy-7),(xx+8,yy-1),(xx+5,yy+1),(xx+1,yy),
                (xx-2,yy+4),(xx-5,yy+2),(xx-8,yy+4),(xx-7,yy+1),(xx-span*.67,yy+4),(xx-span*.46,yy-1),(xx-5,yy-5)],pal[2])
        if idx not in (0,4):
            blade_group(p,xx-6,yy-3,idx,pal[3])
    if kind!='fir':
        p.line([(48+tilt,18),(46+tilt,13),(47+tilt,10)],'#b39691')
        for x,y in [(26,64),(36,54),(53,41),(63,51)]:p.line([(x,y),(x+4,y+1)],'#ad8c8b')


def shrub(p,ash=False,flower=False):
    pal=MIST if ash else FRUIT
    p.oval((23,79,74,87),(56,58,49,42))
    outline=[(21,79),(22,74),(26,72),(25,69),(28,65),(33,64),(35,60),(41,59),(44,60),
             (48,56),(54,56),(59,58),(61,62),(66,62),(70,65),(71,69),(74,70),(76,75),
             (72,78),(68,78),(66,81),(60,80),(55,83),(50,82),(46,84),(41,82),(35,83),(31,80),(25,81)]
    p.poly(outline,pal[1],pal[0])
    p.poly([(24,75),(28,71),(29,66),(34,65),(37,62),(43,62),(49,58),(55,58),(59,61),
            (56,63),(59,65),(65,64),(70,66),(67,70),(62,70),(61,73),(56,73),(52,76),
            (47,74),(44,77),(39,76),(36,78),(31,75),(27,77)],pal[2])
    for x,y in [(30,71),(41,65),(51,62)]:blade_group(p,x,y,x,pal[3])
    if flower:
        for i,(x,y) in enumerate([(30,73),(40,65),(51,67),(62,72)]):
            p.poly([(x-2,y-1),(x,y-2),(x+1,y-1),(x+3,y),(x+1,y+2),(x-1,y+2)],'#e7bd94','#b78c79')
            p.d.point((x,y),fill='#f7d998')


def alder(p):
    trunk(p,-5,.78,True)
    pal=('#585a5a','#75827a','#91a091','#acb59b')
    branches=[((-4,49),(-16,37),(-21,26)),((0,48),(8,38),(14,24)),((-3,52),(-1,37),(-6,18))]
    for base,mid,tip in branches:
        p.line([(48+u,v) for u,v in (base,mid,tip)],'#716d62',3)
        for j,(x,y,dx,dy) in enumerate([(tip[0],tip[1],-7,7),(tip[0]+1,tip[1]+4,8,7),
                     (mid[0],mid[1],-9,6),(mid[0],mid[1]+2,6,8),(tip[0],tip[1]+6,-4,15)]):
            leaf(p,48+x,y,dx,dy,pal[1+j%3],pal[0])


def snag(p,split=False):
    trunk(p,4 if split else -2,.80,True)
    if split:
        parts=[([(46,61),(47,45),(53,37),(57,23),(54,17)],4),([(50,42),(64,37),(69,26)],3),
               ([(45,55),(34,49),(30,40),(24,36)],3),([(52,40),(50,29),(46,24)],2)]
    else:
        parts=[([(45,66),(42,51),(46,39),(43,26),(46,17)],5),([(45,45),(54,39),(59,30),(59,23)],3),
               ([(43,49),(36,42),(35,33),(28,29)],3),([(45,55),(58,49),(65,43)],2)]
    for line,w in parts:
        p.line(line,'#544951',w+2);p.line(line,'#8c7473',w);p.line(line[-2:],'#b29a87',1)
    for x,y in ([(39,52),(56,38),(31,43)] if split else [(35,39),(53,40),(60,47)]):
        leaf(p,x,y,5,-3,'#a8938a','#6d5f64')
    p.line([(32,83),(40,81),(44,76)],'#a29178')


def stone(p,ash,loose=False):
    shade,mid,light,edge=('#796c78','#978590','#b5a296','#665c68') if ash else ('#838b77','#a3ab8c','#c5c6a0','#697564')
    def chunk(x,y,w,h,slope):
        p.poly([(x-w//2,y-4),(x-w//2+2,y-h*.67),(x-w*.25,y-h),(x+w*.08,y-h-1),
                (x+w*.36,y-h+slope),(x+w*.52,y-h*.35),(x+w*.46,y-2),(x+w*.2,y+1),(x-w*.26,y+1)],shade,edge)
        p.poly([(x-w//2+2,y-h*.52),(x-w*.23,y-h+2),(x+w*.08,y-h+1),(x+w*.27,y-h+slope),
                (x+w*.14,y-h*.49),(x-w*.10,y-h*.45),(x-w*.26,y-3)],mid)
        p.line([(x-w*.31,y-h*.73),(x-w*.18,y-h+2),(x+w*.04,y-h+1)],light,2)
    p.oval((20,80,76,88),(55,56,52,43))
    if loose:chunk(46,82,38,16,4);chunk(28,85,12,6,2);chunk(66,84,14,7,3)
    else:chunk(56,78,34,22,6);chunk(36,84,25,14,3);chunk(63,85,15,7,2)
    if not ash:
        for x,y in [(34,76),(45,65)]:leaf(p,x,y,5,-3,'#aab184')


def groves(new):
    broad(new('oak'));broad(new('orchard'),1,True)
    conifer(new('fir'),'fir');conifer(new('ashfir'),'ash',4)
    shrub(new('hedge'));shrub(new('heath'),True);snag(new('snag'))
    stone(new('basalt'),True);stone(new('limestone'),False)
    broad(new('oakLean'),1);broad(new('orchardLow'),2,True);broad(new('youngOak'),2)
    conifer(new('firLean'),'fir',-6);conifer(new('ashLean'),'ash',-5)
    snag(new('splitSnag'),True);alder(new('alder'));shrub(new('hedgeBloom'),False,True)
    stone(new('basaltLow'),True,True);stone(new('limeLow'),False,True)
