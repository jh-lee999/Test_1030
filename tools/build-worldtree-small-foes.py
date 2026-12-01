"""Bake the four facings and twelve poses of each field creature into 32px cells."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

INK = '#503e47'
CREAM = '#fff0c9'
PALETTES = [
    ('#82574a', '#bc8461', '#edd19a'), ('#46616e', '#789b97', '#bbd4b9'),
    ('#a15c49', '#ed9864', '#ffca76'), ('#765b81', '#b390b1', '#e1c3d3'),
    ('#725e69', '#c19b9c', '#f2d4af'), ('#615274', '#978ca9', '#c6b9cd')
]


class Pose:
    def __init__(self, kind, facing, frame):
        self.image = Image.new('RGBA', (32, 32))
        self.draw = ImageDraw.Draw(self.image)
        self.shade, self.mid, self.light = PALETTES[kind]
        self.side = facing in ('left', 'right')
        self.back = facing == 'up'
        self.blink = frame in (1, 5, 10)
        self.beat = (0, 0, -1, 0, 1, -1, -2, 1, 2, 0, -1, -2)[frame]
        self.dx = (0, 0, 0, 0, 0, -1, -1, 1, 1, 0, -1, -1)[frame] if self.side else 0
        self.dy = (0, 1, 0, -1, 0, 1, 2, -2, -1, 0, -2, 1)[frame]

    def pts(self, points):
        return [(x+self.dx, y+self.dy) for x,y in points]

    def oval(self, box, fill, outline=INK):
        self.draw.ellipse(self.pts([box[:2], box[2:]]), fill, outline)

    def poly(self, points, fill, outline=INK):
        self.draw.polygon(self.pts(points), fill, outline)

    def line(self, points, fill=INK, width=1):
        self.draw.line(self.pts(points), fill, width=width)

    def face(self, x, y):
        if self.back:
            return
        for dx in ([0] if self.side else [-3, 3]):
            self.line([(x+dx,y),(x+dx+int(self.blink),y+int(not self.blink))])
            if not self.blink:
                self.line([(x+dx-1,y-1),(x+dx,y-1)], CREAM)

    def feet(self, x1, x2, color):
        for side,x in [(-1,x1),(1,x2)]:
            y=24+side*(self.beat%2)
            self.oval((x-2,y-2,x+2,y),color)


def mouse(p):
    s=p.side
    p.line([(9,21),(5,20),(3,17),(4,12),(6,11)],INK,3)
    p.line([(8,20),(5,19),(4,16),(5,12)],'#dcad83')
    p.feet(12,21,p.shade)
    p.oval((7,10,25,24),p.shade)
    p.oval((9,11,24,22),p.mid,None)
    if not p.back:
        p.oval((15 if s else 10,16,26 if s else 22,23),p.light)
    p.oval((9,8,15,15),p.mid)
    p.oval((10,10,13,13),'#dfa584',None)
    if not s:p.oval((19,8,24,15),p.mid)
    p.poly([(8,13),(9,9),(13,6),(18,5),(22,7),(25,11),(25,13),(16,12)],'#84634e')
    p.line([(11,10),(14,8),(18,7)],'#c9a479',2)
    p.poly([(16,7),(16,5),(18,3),(21,3),(19,6)],'#829568')
    p.face(22 if s else 16,16)
    if not p.back:p.line([(24 if s else 15,19),(26 if s else 16,19)],INK,2)


def beetle(p):
    for side in [-1,1]:
        for n,y in enumerate((16,19,22)):
            x=16+side*8
            p.line([(x,y),(x+side*3,y-1),(x+side*(3+n%2),y+1+(p.beat+n)%2)],INK,2)
    p.oval((6,9,25,23),p.shade)
    p.oval((7,8,24,21),p.mid)
    p.line([(9,14),(11,11),(16,10)],p.light,2)
    p.line([(11,20),(14,17),(17,12),(21,10)],p.shade,2)
    x=21 if p.side else 16
    if not p.back:
        p.oval((x-5,15,x+5,22),p.shade)
        p.line([(x-3,18),(x+3,18)],'#b4f1df' if not p.blink else '#779e97',2)
    for dx in (-4,3):
        y=12 if p.back else 16
        p.line([(x+dx,y),(x+dx+1,y-4),(x+dx+3,y-6)],INK)
        p.oval((x+dx+1,y-8,x+dx+4,y-5),'#eac67d')
    p.poly([(9,13),(11,12),(13,13),(13,16),(10,17),(8,15)],'#bdbc9a')
    p.line([(10,15),(12,13)],p.shade)


def newt(p):
    s=p.side
    tip=8+p.beat
    p.line([(12,20),(7,20),(4,17),(4,tip+5)],p.shade,4)
    p.poly([(3,tip+5),(2,tip),(4,tip+1),(5,tip-4),(8,tip),(7,tip+5)],'#de7951')
    p.line([(4,tip+3),(4,tip)],'#ffd779',2)
    p.feet(12,22,p.mid)
    p.oval((7,14,24,23),p.mid)
    x=21 if s else 16
    p.poly([(x-7,15),(x-7,10),(x-3,6),(x,8),(x+4,6),(x+7,11),(x+7,17),(x+4,20),(x-4,20)],p.mid)
    p.line([(x-5,11),(x-3,9)],p.light,2)
    if not p.back:
        p.oval((x-4,15,x+7,20),p.light,None)
        p.face(x+3 if s else x,13)
    for n in range(3):
        p.line([(9+n*3,15-n),(10+n*3,13-n)],p.shade,2)


def spider(p):
    for d in (-1,1):
        for n in range(3):
            y=15+3*n;h=(p.beat+n)%3
            p.line([(16+d*6,y),(16+d*(10+n),y-3),(16+d*(12-n),y+h+1)],INK,2)
            p.line([(16+d*8,y-1),(16+d*(10+n),y-2)],p.mid)
    p.oval((6,7,24,22),p.mid)
    for x,y in [(8,15),(11,12),(15,10)]:
        p.line([(x,y+4),(x+1,y),(x+5,y-3)],p.light)
    p.line([(9,10),(13,9),(19,12),(22,16)],p.shade,2)
    p.line([(13,7),(16,6),(19,7),(17,9)],p.light)
    if not p.back:
        x=21 if p.side else 16
        p.oval((x-6,15,x+5,24),p.shade)
        p.face(x,18)
        p.line([(x-2,22),(x-1,23)],CREAM)
        p.line([(x+2,22),(x+2,23)],CREAM)


def crab(p):
    p.feet(10,22,'#bb755a')
    for d in (-1,1):
        x=16+d*8;y=19-p.beat if d==1 else 20
        p.line([(16+d*5,23),(x,23),(x+2*d,y)],INK,3)
        p.poly([(x-3,y),(x-4,y-4),(x-2,y-5),(x,y-2),(x+2,y-5),(x+4,y-4),(x+3,y),(x,y+2)],'#dd946d')
    p.poly([(6,18),(8,12),(13,9),(14,5),(17,3),(20,5),(21,9),(25,12),(26,17),(23,21),(11,21)],p.mid)
    p.poly([(9,16),(11,12),(17,10),(20,12),(21,15),(18,18),(14,17),(13,14),(16,13),(18,14)],p.light,p.shade)
    p.line([(15,8),(17,6),(19,7)],CREAM,2)
    if not p.back:
        x=20 if p.side else 16
        p.oval((x-5,18,x+5,24),'#e1a67f')
        p.face(x,20)


def bat(p):
    wing=7+p.beat*2
    for d in (-1,1):
        span=8 if p.side and d==1 else 13
        p.poly([(16+d*3,15),(16+d*8,wing+3),(16+d*span,wing),(16+d*(span-1),wing+7),(16+d*(span-3),wing+6),(16+d*7,wing+11),(16+d*5,wing+10),(16+d*3,21)],p.mid)
        p.line([(16+d*4,17),(16+d*8,wing+5),(16+d*(span-1),wing+2)],p.light)
    p.oval((11,12,22,22),p.shade)
    p.poly([(10,14),(9,7),(11,5),(15,10),(18,10),(22,5),(23,7),(22,15),(19,18),(13,18)],p.mid)
    p.line([(11,8),(13,11)],'#dcacac',2)
    if not p.back:
        p.face(19 if p.side else 16,13)
        p.poly([(14,20),(16,18),(18,20),(19,23),(13,23)],'#d8aa66')
        p.line([(14,22),(17,22)],'#ffe1a0')
        p.line([(16,24),(16,25)],INK)


def build():
    sheet=Image.new('RGBA',(12*32,6*4*32))
    for kind,paint in enumerate((mouse,beetle,newt,spider,crab,bat)):
        for row,facing in enumerate(('down','left','right','up')):
            for frame in range(12):
                pose=Pose(kind,facing,frame)
                paint(pose)
                image=ImageOps.mirror(pose.image) if facing=='left' else pose.image
                x0,y0,x1,y1=image.getbbox()
                assert min(x0,y0,32-x1,32-y1)>=1, (kind,facing,frame)
                sheet.paste(image,(frame*32,(kind*4+row)*32))
    sheet.save(Path(__file__).resolve().parents[1]/'assets/worldtree-plush/small-foes.webp',lossless=True,method=6)


if __name__=='__main__':
    build()
