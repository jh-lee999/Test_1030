"""Bake the field monsters' 48px turnarounds, then pose them around a fixed foot."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/worldtree-plush'
CELL=48
BROWN='#594448'
CREAM='#fff0cd'


class Pen:
    def __init__(self):
        self.im=Image.new('RGBA',(CELL,CELL))
        self.d=ImageDraw.Draw(self.im)

    def oval(self,box,fill,edge=BROWN):
        self.d.ellipse(box,fill,edge)

    def poly(self,pts,fill,edge=BROWN):
        self.d.polygon(pts,fill,edge)

    def line(self,pts,color,width=1):
        self.d.line(pts,color,width)

    def flower(self,x,y,petal,core):
        for dx,dy in [(-1,-2),(1,-2),(2,0),(1,2),(-1,2),(-2,0)]:
            self.d.point((x+dx,y+dy),petal)
        self.d.rectangle((x-1,y-1,x+1,y+1),petal);self.d.point((x,y),core)

    def bow(self,x,y,body,light):
        self.poly([(x,y),(x-4,y-3),(x-6,y-2),(x-5,y+3),(x-2,y+2),(x,y+1)],body)
        self.poly([(x+1,y),(x+4,y-3),(x+6,y-2),(x+5,y+3),(x+1,y+1)],body)
        self.line([(x-4,y-1),(x-2,y)],light);self.line([(x+4,y-1),(x+2,y)],light)
        self.oval((x-1,y-1,x+1,y+2),body)


def magic_fork(p,back):
    # Decorated rake with a single slipper and a ribbon knotted beside its head.
    p.poly([(22,10),(25,10),(27,32),(26,36),(23,36)],'#aa7180')
    p.line([(24,14),(25,31)],'#db9aa1')
    p.oval((20,33,28,37),'#cc90a4')
    p.line([(21,35),(26,35)],'#fbd3d9')
    p.poly([(10,9),(14,6),(30,5),(35,7),(35,13),(32,16),(31,11),(28,11),(28,17),(25,19),(24,12),(20,12),(19,18),(16,19),(15,12),(13,13),(12,18),(10,18),(9,13)],'#cf9ca2')
    p.line([(12,9),(15,7),(26,7)],'#f8ccd0')
    if not back:
        for x,y,c in [(12,10,'#e9bc59'),(17,13,'#94bab8'),(24,10,'#eebcce'),(28,8,'#dca768')]:
            p.oval((x-1,y-1,x+1,y+1),c)
    else:p.poly([(21,8),(26,8),(26,13),(23,15),(20,12)],'#90606d')
    x=15 if back else 31
    p.poly([(x-1,7),(x+1,7),(x,19),(x-3,17)],'#a75565')
    p.poly([(x,7),(x+2,7),(x+5,16),(x+2,16)],'#c36b76')
    p.bow(x,7,'#c65f6c','#f09797')


def raccoon(p,back):
    # The crooked sack is almost as tall as its carrier. Its rolled rim is open.
    bx=12 if back else 31
    p.oval((bx-7,12,bx+8,34),'#a78d89')
    p.oval((bx-5,9,bx+4,14),'#d0b1a7')
    p.line([(bx-4,11),(bx+2,12)],'#725c61',2)
    for x,y in [(bx+3,18),(bx+5,22),(bx+4,28)]:
        p.line([(x-2,y+1),(x+1,y-1)],'#755965');p.line([(x-1,y-1),(x,y+1)],'#755965')
    p.oval((10,25,21,33),'#8e8588');p.line([(13,27),(17,31)],'#504850',3)
    for x in (18,25):p.poly([(x-2,29),(x+2,29),(x+3,37),(x-2,37),(x-3,35)],'#5f585f')
    p.oval((15,20,29,32),'#b3a5a0');p.line([(16,28),(27,28)],'#644f4c',2)
    for x in (14,25):
        p.oval((x-3,6,x+4,15),'#77717a');p.oval((x-1,8,x+2,12),'#bba4ae')
    p.oval((10,9,31,23),'#797781')
    p.line([(14,11),(18,10),(23,10)],'#aaa5aa',2)
    p.line([(12,13),(17,12),(19,13)],'#a6a0a7')
    p.line([(26,10),(28,12)],'#b4a9ae')
    if not back:
        p.poly([(10,16),(15,14),(19,16),(22,16),(26,14),(31,15),(28,20),(23,21),(17,21),(13,20)],'#514b54')
        p.line([(14,16),(17,17)],CREAM);p.line([(23,17),(26,16)],CREAM)
        p.oval((15,18,26,23),'#d5ccca');p.oval((18,18,23,20),'#473d46')
        p.line([(15,23),(19,25),(21,24),(24,25),(27,23)],'#e6d8d4',2)
        p.oval((16,28,20,31),'#594a50')
    else:
        p.line([(13,18),(17,20),(22,20),(28,18)],'#a59ca0')
        p.line([(16,23),(23,29)],'#695151',2)
        p.oval((8,18,19,32),'#ae9590');p.line([(11,20),(15,27)],'#85666a')


def golem(p,back):
    rim='#334842';green='#52675a';light='#738877';seam='#a7cdc0'
    def rock(box,color):
        x,y,w,h=box
        p.poly([(x+2,y),(x+w-2,y),(x+w,y+2),(x+w-1,y+h-1),(x+2,y+h),(x,y+h-3),(x,y+3)],color,rim)
        p.line([(x+2,y+2),(x+w-3,y+1)],light)
    for x in (13,25):rock((x,29,9,8),green)
    rock((11,10,26,21),green)
    for x in (4,32):
        rock((x,12,12,11),green);rock((x,22,12,14),'#485c4e')
        p.line([(x+1,23),(x+9,23)],seam,2)
        p.poly([(x+4,15),(x+6,13),(x+9,16),(x+6,18)],'#a0bda9',light)
        p.line([(x+5,29),(x+7,27),(x+8,26)],light)
    for x in (14,21,29):p.poly([(x,10),(x+3,5),(x+6,10)],'#829483',rim)
    rock((15,9,17,14),'#4d5e50')
    if not back:
        for x in (17,25):
            p.poly([(x,14),(x+5,14),(x+5,16),(x,16)],'#9abb60',rim)
        p.line([(20,20),(27,20)],rim,2)
    else:
        rock((18,12,12,8),'#566d5d');p.line([(21,15),(26,15)],light)
    p.poly([(17,24),(22,22),(28,23),(32,26),(29,29),(20,29)],'#839f8b',rim)
    for x in (20,24,28):p.line([(x-1,24),(x+1,28)],seam)
    for x,y in [(8,29),(35,27),(16,33),(29,32)]:
        p.poly([(x,y),(x+2,y-2),(x+3,y),(x+1,y+2)],'#698675','#3e5347')
    p.line([(16,10),(19,9),(21,10)],'#9baf94')
    p.line([(23,19),(26,19)],'#36493f')


def pumpkin(p,back):
    for x in (5,32):
        p.oval((x,24,x+10,33),'#4e4144')
        for a in (x+1,x+4,x+7):p.oval((a,24,a+3,28),'#725554')
    p.oval((10,12,38,35),'#72692f')
    p.oval((13,12,34,34),'#8d8339',None);p.oval((17,13,30,34),'#a29745',None)
    p.line([(13,19),(12,23),(13,29)],'#b1a04f')
    if not back:
        for x in (16,27):p.oval((x,21,x+4,25),'#f6cc6e','#bba34f')
        p.poly([(17,28),(21,30),(23,27),(26,30),(30,27),(28,32),(22,33),(19,31)],'#f8cd72','#c1a452')
    else:
        for x in (18,28):p.line([(x,18),(x-2,25),(x,32)],'#b7a854')
    for x,y,ax,ay in [(22,15,9,19),(23,14,13,7),(23,14,20,4),(24,14,32,7),(24,15,38,15),(27,16,32,21),(21,16,20,22)]:
        p.poly([(x,y),((x+ax)//2+2,(y+ay)//2-2),(ax,ay),((x+ax)//2-2,(y+ay)//2+2)],'#ada25c','#776e3b')
        p.line([(x,y),((x+ax)//2,(y+ay)//2)],'#dac77c')
    p.line([(25,13),(29,8),(30,5),(32,4),(34,5),(33,7),(31,7)],'#77633d')


def bear(p,back):
    # Daisies, cream belly, blue overalls and a yellow bow around the strap.
    for x in (16,27):p.oval((x-3,30,x+3,38),'#ab7655')
    p.oval((8,14,38,33),'#a97855')
    for x in (8,33):p.oval((x-2,18,x+5,29),'#ae7852');p.line([(x,26),(x+1,27)],'#cc986a')
    if not back:p.oval((15,17,30,31),'#dfbf8a',None)
    p.poly([(11,27),(19,29),(31,27),(36,25),(35,33),(29,35),(14,34),(11,31)],'#7b92a0')
    p.line([(12,32),(19,33),(26,33),(34,31)],'#b4c1be')
    p.line([(28,17),(25,29)],'#576c7b',3);p.line([(29,18),(26,29)],'#9bb2b8')
    for x in (15,28):p.oval((x-3,5,x+3,11),'#a17457');p.oval((x-1,7,x+1,9),'#785042')
    p.oval((11,7,34,19),'#b3815b')
    if not back:
        for x in (16,27):
            p.line([(x-1,11),(x+1,11)],'#704c41');p.line([(x,13),(x,14)],'#473d3e')
        p.oval((16,14,28,20),'#e7c995');p.oval((20,14,24,16),'#624242')
    else:p.line([(14,11),(17,9),(23,9)],'#c1946f',2)
    p.flower(31 if not back else 14,10,'#f6e4ba','#d79c5e')
    p.bow(29 if not back else 17,19,'#e8ba63','#ffe09a')
    p.flower(10,24,'#e8cba8','#ba864d')
    # Roast on the skewer carried in the source Idle and Attack poses.
    x=32 if back else 6
    p.line([(x-3,34),(x+8,25)],'#775149',2)
    p.poly([(x-4,29),(x,26),(x+4,28),(x+6,31),(x+3,34),(x-2,35)],'#b66454')
    p.line([(x-2,30),(x-1,33),(x+1,33)],'#e8a88a')


def lupalu(p,back):
    # The spirit leans over a transparent, partly filled globe; its ears fan out like petals.
    peach='#edb59c';hair='#df9b81'
    for x in (11,28):
        for ox,oy in [(1,2),(4,0),(7,2),(7,6),(3,8)]:
            p.oval((x+ox-3,6+oy-2,x+ox+2,6+oy+3),peach,hair)
    p.oval((15,8,33,22),peach,hair)
    if not back:
        p.line([(18,13),(19,12),(20,14)],BROWN);p.line([(26,14),(27,12),(28,13)],BROWN)
        p.line([(22,16),(24,17),(26,16)],'#a36b60')
    else:p.line([(18,12),(20,10),(23,11)],'#f3c5a9',2)
    p.flower(30,9,'#fff0ca','#d59b59');p.flower(32,12,'#fff2cb','#d5a356')
    p.oval((11,15,36,38),'#b4b5cb','#57526a')
    p.oval((13,16,34,36),'#e8e2d8',None)
    p.poly([(13,25),(17,24),(24,26),(31,26),(35,23),(35,30),(32,34),(26,37),(19,36),(15,33)],'#86a9c5','#7c8fa9')
    p.line([(14,25),(18,24),(23,25),(30,26),(33,25)],'#b6dfeb')
    p.line([(14,21),(15,18),(18,17)],'#fff8ee',2);p.line([(29,34),(32,32)],'#c5dfeb')
    for x,y in [(28,30),(29,34),(24,34)]:p.flower(x,y,'#eebfbd','#edca7d')
    if back:
        p.oval((19,15,29,26),peach,hair);p.oval((22,22,31,28),peach,hair)
    else:p.oval((14,18,18,22),peach,hair);p.oval((29,17,33,21),peach,hair)


def neutral(paint,back,profile):
    pen=Pen()
    paint(pen,back)
    cut=pen.im.crop(pen.im.getbbox())
    base=profile.getbbox()
    height=base[3]-base[1]
    width=round(cut.width*height/cut.height)
    cut=cut.resize((width,height),Image.Resampling.NEAREST)
    im=Image.new('RGBA',(CELL,CELL))
    im.paste(cut,((CELL-width)//2,38-height))
    return im


# Feet are at row 38. Trail and game renderer both use this anchor. Lunge and
# squash describe the posture inside a cell; travel and lift use the game clock.
#    lean   squash   left/right step   reach
POSES=[(0,0,0,0),(0,1,0,0),(-1,0,-1,0),(0,-1,0,0),(1,0,1,0),
       (-1,1,0,-1),(-2,2,0,-2),(1,-1,0,1),(2,0,0,2),(1,1,0,0),
       (-2,1,0,-1),(-1,2,0,0)]
WEIGHTS=[(1.1,.65),(.85,1.35),(.55,1.4),(.75,1.0),(.65,1.3),(1.15,.55)]


def pose(im,kind,face,frame):
    if frame==0:return im
    lean,squash,step,reach=POSES[frame]
    flex,gait=WEIGHTS[kind]
    forward=(-1 if face==1 else 1) if face in (1,2) else 0
    depth=1 if face==0 else -1 if face==3 else 0
    out=Image.new('RGBA',im.size)
    source,dest=im.load(),out.load()
    # Sample inversely: adjacent joints keep a continuous silhouette. The top
    # of a rake flexes, a stone torso stays square, a planted leg carries weight.
    for y in range(1,CELL-1):
        upper=max(0,min(1,(38-y)/30))
        legs=max(0,min(1,(y-24)/10))
        shoulders=max(0,1-abs(y-23)/11)
        for x in range(1,CELL-1):
            side=max(-1,min(1,(x-24)/8))
            sway=(forward or 1)*lean*flex*upper
            stride=step*legs*side*gait
            hand=reach*shoulders*max(0,(x-24)*forward/16)
            sx=round(x-sway-hand*forward-stride*.65*forward)
            sy=round(y-squash*upper-legs*step*side*gait-shoulders*reach*depth*.65)
            if 0<=sx<CELL and 0<=sy<CELL:dest[x,y]=source[sx,sy]
    return out


def build():
    profiles=Image.open(ROOT/'tools/sprite-sources/worldtree-field-profiles.png').convert('RGBA')
    sheet=Image.new('RGBA',(12*CELL,6*4*CELL))
    rest=Image.new('RGBA',(4*CELL,6*CELL))
    for kind,paint in enumerate([magic_fork,raccoon,golem,pumpkin,bear,lupalu]):
        left=profiles.crop((0,kind*CELL,CELL,(kind+1)*CELL))
        facings=[neutral(paint,False,left),left,ImageOps.mirror(left),neutral(paint,True,left)]
        for face,im in enumerate(facings):
            rest.paste(im,(face*CELL,kind*CELL))
            for frame in range(12):
                source=profiles.crop((frame*CELL,kind*CELL,(frame+1)*CELL,(kind+1)*CELL))
                if face in (1,2) and source.getbbox():
                    cel=source if face==1 else ImageOps.mirror(source)
                else:
                    cel=pose(im,kind,face,frame)
                x,y,r,b=cel.getbbox()
                assert min(x,y,CELL-r,CELL-b)>=1,(kind,face,frame)
                sheet.paste(cel,(frame*CELL,(kind*4+face)*CELL))
    sheet.save(OUT/'small-foes.webp',lossless=True,method=6)
    rest.save(OUT/'field-monster-turns.webp',lossless=True,method=6)


if __name__=='__main__':
    build()
