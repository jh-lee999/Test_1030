"""Paint Naia and Ifrit in Butter's 64px field proportions. See the Elias credits for costume references."""
from pathlib import Path
from worldtree_gabia import gabia
from PIL import Image, ImageDraw, ImageOps

INK='#674f50'
DEST=Path(__file__).resolve().parents[1]/'assets/worldtree-elias/journey-spirits.webp'

def sprite(who,face,pose):
    image=Image.new('RGBA',(64,64)); d=ImageDraw.Draw(image)
    def poly(points,fill,edge=INK):d.polygon(points,fill=fill,outline=edge)
    def line(points,fill,w=1):d.line(points,fill=fill,width=w,joint='curve')
    def oval(box,fill,edge=None):d.ellipse(box,fill=fill,outline=edge)
    back=face=='up'; side=face in ('left','right'); bob=pose==1
    q=Image.new('RGBA',(64,64));ImageDraw.Draw(q).ellipse((16,53,48,58),fill=(71,64,66,48))
    if who=='naia':
        skin='#f0cbb7'; hair='#c3dce2'; hairshade='#9eafcc'; dress='#a5d1de'
        for x in (25,35): oval((x,48,x+5,56),skin,INK);line([(x+1,55),(x+5,55)],'#8c766c',2)
        poly([(25,32),(38,32),(40,39),(38,42),(44,47),(42,50),(36,49),(32,53),(28,50),(23,51),(19,48),(25,41),(23,38)],dress)
        line([(23,46),(28,49),(32,46),(35,48),(40,46)],'#e4ebdb',2)
        if not back:line([(25,37),(30,40),(38,37)],'#faf0dc',3);oval((29,37,34,42),'#deb864','#967650')
        for x,dx in [(19,-1),(44,1)]:
            for j in range(3):
                t=x+dx*j+(pose==2 and j==2);y=29+j*5
                poly([(t,y-3),(t+4,y-2),(t+5,y+1),(t+2,y+5),(t-2,y+3),(t-3,y+1)],hair,hairshade)
                line([(t-1,y),(t+1,y-1),(t+3,y)],'#e4eade')
            oval((t-1,y+4,t+2,y+7),'#deb464','#a48a60')
        poly([(14,22),(21,15),(34,13),(43,16),(49,23),(50,31),(47,37),(41,40),(34,41),(26,40),(17,38),(13,34),(12,28)], hair if back else skin)
        if back:
            poly([(14,24),(22,18),(37,16),(46,19),(50,26),(48,33),(43,38),(40,37),(36,40),(34,38),(28,41),(25,38),(21,39),(17,36)],hair,hairshade)
            line([(21,30),(22,34),(25,37)],'#eef0df',2)
        else:
            eyes=[(17,28)] if side else [(20,28),(34,28)]
            for x,y in eyes:
                oval((x-5,y+5,x+4,y+10),'#eab6ac')
                if pose==1:line([(x-1,y+4),(x+3,y+5),(x+6,y+3)],INK,2)
                else:
                    oval((x,y,x+5,y+6),'#75ada7',INK);line([(x-2,y+1),(x,y),(x+5,y)],INK,2);d.point((x+1,y+2),fill='#f4efda')
            line([(19 if side else 29,37),(22 if side else 32,37)],'#a07a77')
            poly([(12,28),(16,19),(23,15),(35,14),(44,17),(49,24),(49,31),(45,34),(43,27),(40,28),(37,24),(32,28),(29,24),(25,27),(24,24),(19,28),(18,25),(15,30)],hair,hairshade)
            line([(17,22),(22,18),(28,17)],'#ebede3',2)
        # A wide floppy sunhat, dipped at one end; Naia's flower sits in its band.
        poly([(4,17),(8,13),(17,11),(21,6),(27,3),(34,3),(40,6),(44,12),(51,14),(59,15),(57,19),(50,22),(39,21),(28,18),(20,18),(14,21),(7,22),(4,20)],'#c19d8c')
        poly([(13,13),(20,10),(22,6),(29,4),(35,5),(39,8),(41,13),(33,14),(23,12)],'#dfbc9e','#a08476')
        line([(15,13),(24,12),(33,14),(42,13)],'#a28382',2);line([(5,18),(13,16),(21,15),(30,17),(46,20),(55,17)],'#e1bf9f',2)
        fx=24 if side else 37
        for dx,dy in [(-2,0),(0,-2),(2,0),(0,2)]:oval((fx+dx-1,11+dy-1,fx+dx+1,11+dy+1),'#f1d380')
        d.point((fx,11),fill='#9c7954');line([(fx+2,10),(fx+5,7)],'#90a76b',2)
        if pose==2 and not back:oval((20,39,25,43),skin,INK)
    else:
        ember='#c36b4c'; gold='#e8b75f'; light='#ffe68f'; dark='#8e5348'
        for x in (18,34):
            poly([(x+3,44),(x+9,44),(x+11,51),(x+14,54),(x+13,56),(x+1,56),(x-1,52)],ember)
            line([(x+1,51),(x+8,48),(x+10,51)],gold,2)
        poly([(22,33),(36,32),(43,37),(45,45),(41,49),(35,47),(31,51),(25,46),(18,47),(15,42),(16,37)],'#b96244')
        poly([(29,36),(35,42),(31,48),(26,42)],gold,dark);poly([(30,39),(33,42),(31,45),(28,42)],'#dc7849',dark)
        for x,y in [(16,39),(41,39+(pose==2))]:oval((x-4,y-3,x+6,y+5),gold,dark);line([(x-2,y),(x,y+2),(x+3,y-2)],'#b77a46')
        poly([(12,31),(13,22),(16,16),(17,9),(20,14),(23,9),(25,4),(28,8),(33,4),(38,2),(42,1),(41,8),(46,5),(46,11),(50,10),(49,17),(52,21),(50,28),(46,32),(45,36),(37,39),(27,39),(19,37)],'#de8350')
        poly([(16,25),(17,19),(20,15),(21,9),(24,16),(26,12),(29,7),(30,14),(34,10),(38,9),(36,15),(39,14),(45,11),(42,18),(45,18),(40,24),(31,28),(23,27)],'#f4b85d','#c67e47')
        line([(19,22),(23,17),(24,21),(27,18)],light,2)
        if back:line([(21,31),(30,35),(39,32)],'#e6a45a',2)
        else:
            poly([(13,28),(17,23),(25,24),(31,27),(37,23),(45,22),(48,28),(46,33),(42,36),(32,39),(24,39),(17,37),(12,33)],'#a65e49',dark)
            for x in ([16] if side else [18,34]):
                if pose==1:line([(x-1,30),(x+3,31),(x+6,29)],'#f9d876',2)
                else:oval((x,28,x+6,32),light,dark);line([(x-1,28),(x+3,29),(x+6,27)],'#874e41',2)
            oval((18 if side else 27,34,23 if side else 33,38),'#f4c777',dark)
        for x,sign in [(16,-1),(43,1)]:
            poly([(x,26),(x-sign*2,21),(x,16),(x+sign*3,14),(x+sign*5,10),(x+sign*6,15),(x+sign*4,20),(x+sign,23)],gold,dark)
            line([(x,20),(x+sign*3,21)],'#af7648')
        if not back:
            x=47 if not side else 43
            line([(x-3,55),(x+4,31),(x+6,24)],'#754c48',3);line([(x-3,53),(x+3,33)],'#d68d5d');line([(x-1,32),(x+7,34)],gold,3)
    if face=='right':image=ImageOps.mirror(image)
    q.alpha_composite(image,(0,int(bob)));return q

sheet=Image.new('RGBA',(256,576))
for row,who in enumerate(('naia','ifrit')):
    for i,face in enumerate(('down','left','right','up')):
        for pose in range(3):sheet.paste(sprite(who,face,pose),(64*i,64*(row*3+pose)))
for col,face in enumerate(('down','left','right','up')):
    for pose in range(3):sheet.paste(gabia(face,pose),(64*col,64*(6+pose)))
sheet.save(DEST,lossless=True,method=6)
