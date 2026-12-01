"""Weathered limestone and juniper on the open Spirit Mountain approach."""
from pathlib import Path
from PIL import Image

INK='#596d71'
SHADE='#84969a'
STONE='#a4b2aa'
LIGHT='#c4cebc'
SNOW='#e3e4c9'


def cliff(p,x,y,w,h,vein=True):
    a=x-w//2
    pts=[(a,y-7),(a+2,y-h//2),(a+w*.18,y-h*.69),(a+w*.26,y-h*.93),
         (a+w*.50,y-h),(a+w*.7,y-h*.9),(a+w*.75,y-h*.72),(a+w*.94,y-h*.60),
         (a+w,y-h*.38),(a+w*.96,y-3),(a+w*.68,y+2),(a+w*.23,y+4)]
    p.poly(pts,SHADE,INK)
    p.poly([(a+3,y-h*.49),(a+w*.19,y-h*.67),(a+w*.28,y-h*.9),(a+w*.5,y-h+2),
            (a+w*.68,y-h*.85),(a+w*.68,y-h*.7),(a+w*.55,y-h*.53),(a+w*.36,y-h*.52),
            (a+w*.24,y-h*.33),(a+w*.10,y-h*.29)],LIGHT)
    p.poly([(a+w*.56,y-h*.51),(a+w*.69,y-h*.71),(a+w*.9,y-h*.58),(a+w*.95,y-h*.40),
            (a+w*.76,y-h*.28),(a+w*.63,y-h*.31),(a+w*.41,y-h*.17)],STONE)
    p.line([(a+w*.19,y-h*.70),(a+w*.31,y-h*.93),(a+w*.49,y-h+1)],SNOW,2)
    if vein:
        p.line([(a+w*.34,y-h*.65),(a+w*.43,y-h*.54),(a+w*.40,y-h*.4),(a+w*.49,y-h*.3)],'#d5d9be',2)
        p.line([(a+w*.42,y-h*.42),(a+w*.54,y-h*.43)],'#d5d9be')
    for dx,dy in [(.16,.18),(.70,.19),(.84,.12)]:
        p.line([(a+w*dx,y-h*dy),(a+w*(dx+.06),y-h*dy-1)],'#aab6aa')


def split(p,side):
    if side=='solid':
        cliff(p,48,77,68,48)
        p.line([(44,32),(47,40),(44,46),(49,51),(44,56),(46,64),(39,74)],'#6c7474',3)
        p.line([(46,32),(49,39),(47,46),(51,51),(47,56),(48,62)],'#f0dfb0',2)
        p.line([(47,53),(56,51),(60,47)],'#ddcfac',2)
        for x,y in [(23,52),(65,50),(37,37)]:
            p.oval((x-3,y-1,x+4,y+1),'#8fa78a')
    elif side=='left':
        cliff(p,44,77,40,28,False)
        p.poly([(39,51),(47,50),(52,56),(50,62),(55,65),(53,74),(40,77),(34,72)],'#c7c9ac',INK)
        p.line([(41,53),(46,58),(44,64),(49,67)],'#e6dbb6',2)
    else:
        cliff(p,49,77,43,31,False)
        p.poly([(41,47),(47,51),(45,59),(50,62),(46,69),(48,74),(38,74),(32,68),(33,57)],'#d1cdaf',INK)
        p.line([(39,50),(38,58),(42,62),(38,68)],'#e7dfbb',2)


def juniper(p):
    cliff(p,46,80,63,16,False)
    p.poly([(40,77),(42,62),(37,55),(30,50),(32,46),(43,51),(45,46),(43,37),(46,34),
            (49,41),(49,49),(55,45),(63,44),(63,47),(54,50),(49,57),(50,74)],'#897d67',INK)
    p.line([(44,70),(46,62),(43,54)],'#b6a185',2)
    for x,y,r in [(24,49,13),(32,42,16),(47,35,13),(56,44,13),(70,38,12),(41,51,11)]:
        p.poly([(x-r,y+2),(x-r+2,y-4),(x-5,y-8),(x,y-8),(x+4,y-11),(x+r-2,y-7),(x+r+1,y-2),
                (x+r-3,y+3),(x+5,y+5),(x-1,y+3),(x-8,y+5)],'#7a9a81','#607f75')
        p.line([(x-r+3,y-3),(x-6,y-6),(x-1,y-6),(x+3,y-8),(x+8,y-7)],'#abc19a',2)


def vein(p):
    cliff(p,51,77,61,27)
    for x,y,h in [(30,67,18),(45,64,27),(54,68,16)]:
        p.poly([(x-4,y),(x-6,y-h+7),(x-2,y-h-2),(x+2,y-h),(x+7,y-3),(x+4,y+1)],'#a0bcc1',INK)
        p.poly([(x-4,y-h+7),(x-2,y-h),(x,y-h+5),(x+2,y-3),(x,y-2)],'#e5e9d5')
    p.line([(55,55),(61,55),(66,51)],'#d8dabb',2)


def cairn(p):
    cliff(p,47,81,55,15,False)
    cliff(p,45,69,38,16,False)
    cliff(p,47,58,23,12,False)
    p.line([(40,58),(47,57),(53,58)],'#d9a883',2)


def cave(p):
    p.poly([(9,78),(13,63),(15,48),(27,41),(33,28),(47,23),(62,27),(69,39),(79,42),(86,54),(88,73),(80,82),(19,84)],SHADE,INK)
    p.poly([(15,51),(28,43),(35,31),(47,26),(60,29),(65,39),(51,37),(39,42),(31,49),(21,51)],LIGHT)
    p.poly([(21,78),(25,62),(31,51),(44,43),(53,43),(66,50),(74,61),(76,78)],'#5b636c',INK)
    p.poly([(29,78),(32,65),(38,55),(46,51),(54,51),(65,58),(68,75)],'#494d58')
    p.line([(24,71),(29,57),(40,46),(50,42),(61,46)],'#d0c6a9',3)
    p.line([(18,78),(32,75),(45,77),(61,75),(78,77)],'#bcab94',2)
    p.line([(53,29),(59,31),(63,37)],'#e4d8b3',2)


def sheet(Pixel,dest):
    paints=[lambda p:split(p,'solid'),lambda p:split(p,'left'),lambda p:split(p,'right'),juniper,
            lambda p:cliff(p,48,77,71,38),vein,cairn,cave]
    atlas=Image.new('RGBA',(384,192))
    for i,paint in enumerate(paints):
        p=Pixel();paint(p);atlas.paste(p.image,(i%4*96,i//4*96))
    atlas.save(dest/'journey-cloudpass.webp',lossless=True,method=6)
    # Keep the rounded field puppets and all the directional reactions. Only load these two residents here.
    root=Path(dest).parent
    src=Image.open(root/'worldtree-plush/foe-turns.webp').convert('RGBA')
    compact=Image.new('RGBA',(960,640))
    for target,old in enumerate((2,4)):
        compact.paste(src.crop((0,old*320,960,(old+1)*320)),(0,target*320))
    compact.save(dest/'journey-mountain-foes.webp',lossless=True,method=6)
