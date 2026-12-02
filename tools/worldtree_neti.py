"""Neti's excavation sprite. Faces run down, left, right, up in 64 px cells."""
from pathlib import Path
from PIL import Image, ImageOps
from worldtree_mistletoe import Brush

INK = '#624b51'
HAIR = '#af5752'
SHADE = '#894749'
LIGHT = '#cd7564'
HORN = '#394c63'
GOLD = '#d8b582'
SKIN = '#ffe1c8'


def horn(c, x, y, direction):
    def pts(values):
        return [(x + dx * direction, y + dy) for dx, dy in values]
    c.path(pts([(0,0),(3,-3),(5,-9),(5,-13),(8,-10),(10,-5),(10,0),(8,4),(4,6),(1,5)]), HORN, INK)
    c.line(pts([(4,2),(7,-1),(8,-4),(7,-8)]), '#677e8d', 1.2)


def lens(c,x,y,width):
    c.oval((x-width,y-4,x+width,y+4),GOLD,INK)
    c.oval((x-width+1.7,y-2.8,x+width-1.7,y+2.4),'#6a97a5','#4e6171')
    c.line([(x-width+2,y-1.4),(x+.5,y+1.4)],'#c9e3d8',1)


def pose(face,frame):
    c=Brush()
    side=face in ('left','right')
    back=face=='up'
    # The wing and striped tail sit behind the white coat.
    c.path([(39,42),(48,34),(52,36),(55,42),(58,46),(54,45),(49,42),(47,48)],'#465569',INK)
    c.path([(48,39),(51,38),(53,42),(50,41),(47,44)],'#d7baab')
    c.line([(36,51),(43,54),(49,54+frame),(54,50+frame),(57,47+frame)],INK,3)
    c.line([(44,54),(49,54+frame),(54,50+frame),(57,47+frame)],'#af6456',1.6)
    c.path([(52,48+frame),(58,43+frame),(59,49+frame),(56,51+frame)],HORN,INK)
    for x in (24,35):
        c.oval((x-3,51,x+4,58),'#504b51',INK)
        c.line([(x-2,56),(x+2,56)],'#968078')
    c.path([(23,34),(37,33),(41,37),(43,49),(41,53),(36,52),(33,54),(26,53),(19,51),(22,44)],'#e8dfcb',INK)
    if not back:
        c.path([(23,36),(28,36),(34,45),(36,51),(32,51),(28,43)],'#a17858',INK)
        c.path([(31,37),(36,38),(33,43),(29,41)],HORN,INK)
        c.oval((30,39,34,43),'#77aeb2','#87725c')
    c.path([(19,37),(15,40),(15,46),(18,48),(22,43),(24,39)],'#525862',INK)
    c.oval((15,44,20,49),SKIN,INK)
    c.path([(39,37),(44,38),(46,43),(43,47),(39,45)],'#535c64',INK)
    c.oval((40,43,45,48),SKIN,INK)
    # Move the eye line with the bob, leaving the boots planted.
    head=Brush()
    head.path([(16,18),(20,11),(30,8),(39,9),(45,15),(46,26),(48,35),(52,39),(46,43),(40,42),(33,39),(24,42),(15,42),(12,39),(14,32)],HAIR,INK)
    head.path([(15,26),(19,24),(23,31),(21,37),(22,40),(15,39),(13,38)],SHADE)
    if not back:
        head.oval((14 if side else 17,17,39 if side else 45,36),SKIN,INK)
        head.path([(37,24),(45,21),(43,27),(38,30)],SKIN,INK)
        head.line([(40,25),(43,23)],'#ce9685')
        head.path([(15,25),(16,17),(20,12),(30,10),(39,13),(42,17),(43,23),(38,22),(36,19),(35,23),(31,21),(28,17),(27,21),(22,23),(18,23)],HAIR,INK)
        head.path([(28,12),(30,11),(33,13),(34,18),(32,20),(31,16)],'#535b70')
        head.line([(18,19),(20,15),(25,13)],LIGHT,1.1)
        for x in ((19,) if side else (23,36)):
            if frame==2:
                head.line([(x-1,28),(x,27),(x+2,27)],'#80595a',1.1)
            else:
                head.oval((x-1,24.5,x+2.5,29.2),'#6d5567')
                head.path([(x-1,27.6),(x+2,27),(x+1.8,29),(x,29.5)],'#80c6bd')
                head.line([(x-2,25.1),(x+2.5,24.8)],INK,1.2)
        head.line([(18 if side else 28,32),(20 if side else 30,32.8)],'#ba827b')
        head.oval((20 if side else 37,29.5,24 if side else 41,31.1),'#efb6a5')
    else:
        head.path([(17,19),(22,12),(34,10),(41,15),(45,23),(43,32),(38,37),(34,32),(30,38),(26,33),(21,38),(17,33)],HAIR,INK)
        head.line([(21,19),(25,15),(32,14)],LIGHT,1.3)
        head.line([(27,32),(30,26),(30,22)],SHADE)
    head.line([(17,15),(24,12),(32,11),(41,13),(45,17)],'#554b50',3)
    if not back:
        if side:
            lens(head,22,12,5);head.line([(28,12),(39,15)],'#b69975',2)
        else:
            lens(head,25,12,5);lens(head,36,12,5)
            head.line([(29,12),(31,11),(32,12)],GOLD,1.5)
    horn(head,17,20,-1);horn(head,41,20,1)
    c.im.alpha_composite(head.im,(0,2 if frame==1 else 0))
    if face=='right':
        c.im=ImageOps.mirror(c.im)
    return Image.blend(c.im.resize((64,64),Image.Resampling.BOX),c.im.resize((64,64),Image.Resampling.LANCZOS),.22)


if __name__=='__main__':
    sheet=Image.new('RGBA',(3*64,4*64))
    for row,face in enumerate(('down','left','right','up')):
        for frame in range(3):
            sheet.paste(pose(face,frame),(frame*64,row*64))
    out=Path(__file__).resolve().parent.parent/'assets/worldtree-elias/journey-neti.webp'
    sheet.save(out,lossless=True,method=6)
