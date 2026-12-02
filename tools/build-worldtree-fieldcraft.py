"""Native 64px scenery and moving parts for the six-treasure campaign.

The fixed pivot (32, 58) is the foot on a terrain cell. Paint at game resolution.
"""
from pathlib import Path
from PIL import Image, ImageDraw
from worldtree_waygoods import append_waygoods, bread_cart, cot, mooring, writing_desk

DEST = Path(__file__).resolve().parents[1] / 'assets/worldtree-elias/journey-fieldcraft.png'
INK, WOOD, WOODL, WOODD = '#5c5051', '#9b755b', '#d1a97c', '#765a51'
BRASS, GOLD, PALE, GREEN = '#aa815a', '#e3ba76', '#f7df9f', '#6b8977'
TILES = {}


class Cell:
    def __init__(self, name):
        self.image = Image.new('RGBA', (64, 64))
        self.d = ImageDraw.Draw(self.image)
        TILES[name] = self.image

    def poly(self, pts, fill, edge=INK):
        self.d.polygon(pts, fill=fill, outline=edge)

    def oval(self, box, fill, edge=None):
        self.d.ellipse(box, fill=fill, outline=edge)

    def box(self, box, fill, edge=None):
        self.d.rectangle(box, fill=fill, outline=edge)

    def line(self, pts, fill, width=1):
        self.d.line(pts, fill=fill, width=width, joint='curve')

    def shadow(self, width, y=57):
        self.oval((32-width//2, y-2, 32+width//2, y+2), (59, 49, 55, 57))


def moon(p, x, y, r, fill, cut):
    p.oval((x-r, y-r, x+r, y+r), fill)
    p.oval((x-r+2, y-r-2, x+r+2, y+r-2), cut)


def wick(p, x, y, small=False):
    if small:
        p.poly([(x-3,y+1),(x-4,y-3),(x,y-8),(x+1,y-4),(x+3,y-3),(x+2,y)], '#e1a76c', '#ae7957')
        p.line([(x-1,y-1),(x,y-5),(x+1,y-2)], '#ffe39e')
    else:
        p.poly([(x-5,y+1),(x-6,y-3),(x-4,y-8),(x-1,y-12),(x,y-16),(x+3,y-11),(x+2,y-8),(x+5,y-7),(x+6,y-3),(x+4,y+1)], '#d78f64', '#995f59')
        p.poly([(x-2,y),(x-3,y-4),(x,y-9),(x+1,y-6),(x+3,y-4),(x+2,y)], '#ffe19a', None)


def greenery():
    for i in range(3):
        p=Cell('grass'+str(i));p.shadow(21)
        leaves=[(-10,-2,-12,-8),(-8,-1,-10,-12),(-4,0,-5,-13),(0,0,0,-17),
                (3,0,5,-14),(6,-1,11,-13),(10,-1,13,-7),(-3,0,2,-9)]
        for j,(sx,sy,tx,ty) in enumerate(leaves):
            x=32+sx;y=56+sy;a=32+tx+(i-1)*(j%3);b=56+ty+((3*j+i)%4)
            p.poly([(x-2,y),(x-3,(y+b)//2),(a,b),(a+1,b+3),(x+3,y-1),(x+1,y+1)], ['#789951','#83a658','#a4b775'][j%3], '#536f50')
            p.line([(x,y-1),(a,b+2)], ['#bbc681','#a9be79','#c7ce89'][j%3])
        if i==1:
            for x,y in [(25,45),(36,42)]:
                p.line([(x,54),(x,y)],'#6f8d57');p.box((x-1,y-1,x+1,y+1),'#eddb9f')
    p=Cell('stubble')
    p.oval((21,52,43,58),'#89975d')
    for x,h in [(23,2),(26,4),(30,3),(34,4),(38,3),(41,2)]:
        p.line([(x,55),(x-1,55-h)],'#637c4f',2);p.d.point((x-1,55-h),'#cdd19a')
    for name,petals,centers in [('daisy','#f8ddac','#d69b6c'),('ashBloom','#d4a1a9','#f5c799')]:
        p=Cell(name)
        for j,(x,y) in enumerate([(22,52),(28,57),(34,48),(40,55),(46,52)]):
            p.line([(x-2,58),(x,54),(x,y-1)],'#768962' if name=='daisy' else '#8b787d',1)
            p.line([(x-1,55),(x-5,53),(x-3,53)], '#94a778' if name=='daisy' else '#a18c85')
            if j==2 or j%3==0:
                for a,b in [(-2,0),(0,-2),(2,0),(0,2)]:p.box((x+a,y+b,x+a+1,y+b+1),petals)
                p.box((x,y,x+1,y+1),centers)
    p=Cell('bulrush')
    for j,(x,h) in enumerate([(22,10),(27,23),(29,13),(34,21),(38,11),(41,17)]):
        p.line([(x+1,56),(x,51),(x+(j%3)-1,56-h)],'#6c896d',2)
        if h>15:
            a=x+j%3-1;p.oval((a-2,55-h,a+1,61-h),'#92725e','#655e52');p.d.point((a-1,57-h),GOLD)
        else:p.poly([(x+1,56),(x-5,50),(x-6,44),(x-1,49),(x+2,56)],'#8eaa7a','#6c8971')
    p.line([(16,57),(23,56),(37,58),(49,56)],'#b2c8b2')
    p=Cell('lilies')
    for x,y,w in [(20,53,7),(33,48,9),(42,56,5)]:
        p.oval((x-w,y-2,x+w,y+3),'#699789','#55827e');p.line([(x-w+2,y),(x-1,y-2),(x+w-3,y-1)],'#afc4a0')
        p.line([(x+1,y+1),(x+6,y+3)],'#669690')
    for dx,dy in [(-3,0),(-2,-3),(1,-4),(3,-2),(2,0)]:
        p.oval((32+dx,46+dy,35+dx,49+dy),'#e4bcad')
    p.box((34,46,36,47),'#f8db9c')


def furnishings():
    cot(Cell('campCot'))
    writing_desk(Cell('nightdesk'))
    p=Cell('stove');p.shadow(39)
    p.poly([(21,47),(17,40),(17,34),(20,29),(44,29),(48,35),(47,42),(42,47),(39,49),(25,49)],'#777281',INK)
    p.poly([(21,32),(25,31),(23,38),(26,45),(22,43),(19,39)],'#a2979d',None)
    p.oval((16,26,47,34),'#ad8f82',INK);p.oval((19,28,44,32),'#665964');wick(p,32,30)
    for x,dx in [(23,-4),(41,4)]:p.line([(x,46),(x+dx,54),(x+dx*2,55)],WOODD,3)
    p.line([(18,52),(39,55)],WOODL,3);p.line([(24,56),(43,50)],WOOD,3)
    p=Cell('bookbay')
    p.poly([(4,56),(5,25),(8,19),(16,13),(25,10),(37,10),(47,13),(55,20),(59,26),(59,56),(54,58),(7,58)],'#916e62',INK)
    p.poly([(9,53),(9,26),(13,21),(21,16),(28,14),(37,14),(46,17),(52,23),(54,28),(54,54)],'#554953','#735956')
    for y in (33,47):
        for i in range(9):
            x=12+i*4;h=(i*3+y)%5+5
            p.box((x,y-h,x+2,y),['#a38483','#95a18b','#b89471','#987e96'][(i+y)%4])
            if i%2==0:p.line([(x,y-2),(x+2,y-2)],'#d3b792')
        p.box((8,y+1,55,y+3),WOODL,'#796258')
    p.line([(6,56),(6,25),(12,18),(23,13),(36,12)],'#c9a083',2)
    p.box((6,54,58,57),WOOD,INK);p.line([(8,54),(55,54)],WOODL)
    p=Cell('witchBanner')
    p.line([(14,22),(49,22)],WOODD,3);p.line([(14,21),(49,21)],GOLD)
    p.poly([(19,22),(44,22),(43,48),(37,45),(33,53),(29,48),(23,52),(20,46)],'#906c82','#665769')
    p.line([(22,24),(23,43),(25,47)],'#bc92a1',2);p.line([(41,23),(40,41),(38,44)],'#735b74')
    moon(p,32,33,6,'#e3be87','#906c82');p.d.point((37,28),PALE)
    p=Cell('sconce')
    p.poly([(28,52),(27,39),(29,33),(35,33),(37,38),(36,52),(32,55)],'#8f796b',INK)
    p.line([(31,51),(31,43),(36,40)],BRASS,3)
    p.poly([(26,40),(39,40),(37,43),(31,45),(27,43)],GOLD,INK);wick(p,33,39,True)


def industry():
    p=Cell('gearbox');p.shadow(39)
    p.poly([(11,49),(11,36),(17,30),(45,30),(51,35),(51,51),(46,55),(16,55)],'#7c9590','#4f6566')
    p.poly([(12,35),(18,31),(44,31),(49,34),(45,37),(17,37)],'#a9b5a2','#687d77')
    p.box((15,39,35,51),'#526d70','#687e76')
    for y in (41,44,47):p.line([(17,y),(32,y)],'#9caca0',2)
    p.oval((38,37,48,47),'#ccb183','#586d70');p.oval((40,39,46,45),'#e0dab2')
    p.line([(43,43),(45,41)],'#9e6e61',2)
    p.line([(18,54),(45,54),(50,51)],'#5f746d');p.d.point((46,51),GOLD)
    p=Cell('winchSpool');p.shadow(33)
    p.poly([(16,50),(20,46),(45,46),(48,50),(47,56),(15,56)],WOODD,INK)
    p.oval((16,30,31,51),'#b89574',INK);p.box((23,33,43,48),'#947964',INK)
    for x in range(24,42,3):p.line([(x,34),(x-1,37),(x,46)],'#d1b187',2)
    p.oval((36,30,49,51),'#9c806b',INK);p.oval((39,34,46,47),'#bca080','#735e59')
    p.oval((41,38,44,42),'#695a57');p.line([(42,41),(47,45),(51,44)],'#c1a37c',2)
    p=Cell('oreCrate');p.shadow(37)
    p.poly([(12,40),(20,36),(41,37),(51,41),(49,54),(39,57),(12,54)],WOOD,'#655a54')
    p.poly([(13,40),(20,37),(42,38),(49,41),(39,44)],'#b8936e','#77685a')
    p.line([(39,44),(39,56)],'#776357',2)
    for x in (17,24,32):p.line([(x,43),(x,53)],'#846956')
    p.line([(15,51),(34,44)],WOODL,3);p.line([(15,52),(35,45)],'#886b58')
    for x,y in [(17,39),(22,39),(28,40),(32,39),(39,41)]:
        p.poly([(x-3,y),(x-2,y-4),(x+1,y-6),(x+4,y-4),(x+5,y),(x+1,y+2)],'#889d9a','#5b7476')
        p.line([(x-2,y-3),(x+1,y-5),(x+3,y-4)],'#bfd0b8')
    p=Cell('mineLamp')
    p.poly([(24,47),(26,38),(28,35),(36,35),(40,39),(40,48),(36,53),(28,53)],'#867d68','#4d5754')
    p.oval((26,38,38,50),'#dfac72','#a18c69');p.oval((28,39,35,47),'#f4d698')
    p.line([(26,46),(38,46)],'#9e8b6b');p.line([(32,37),(31,49)],'#c19f70')
    p.box((25,50,39,53),'#7d7c66','#4f5a55');p.line([(28,35),(30,32),(34,32),(36,35)],'#a69b7c',2)
    p=Cell('sluiceWeight');p.shadow(35)
    p.poly([(13,48),(14,40),(21,31),(27,28),(38,27),(45,31),(51,39),(52,48),(46,55),(37,58),(22,56),(15,53)],'#8d8280','#60565b')
    p.poly([(15,40),(22,32),(27,29),(37,29),(44,33),(46,36),(36,40),(25,43)],'#b6aa97','#9c9183')
    p.poly([(36,41),(47,37),(50,41),(50,47),(44,53),(37,55)],'#736e72',None)
    p.line([(15,48),(21,52),(31,54)],'#9e8e80',2)
    for a,b in [(23,18),(39,34)]:
        p.line([(a,31),(a+4,33),(b+7,40),(b+4,45),(b+5,54)],'#6f6361',4)
        p.line([(a,31),(a+3,33),(b+6,40),(b+3,45),(b+4,53)],'#bc9669',3)
        p.line([(a,31),(a+3,33),(b+6,39)],'#e4bd83')
    p.poly([(25,43),(29,41),(33,43),(33,48),(29,51),(25,49)],'#d3ae76','#7b695f')
    p.line([(27,45),(29,43),(31,44)],PALE)
    mooring(Cell('mooring'))


def bakery():
    bread_cart(Cell('breadCart'))
    p=Cell('bun')
    p.oval((20,43,44,55),'#e4b675','#946d52')
    for x in (25,31,37):p.line([(x,47),(x+2,45),(x+4,45)],'#f7dca0',2)
    p.line([(23,52),(29,54),(39,53)],'#bb875f')
    for name,width in [('coinFace',12),('coinSide',6)]:
        p=Cell(name);x=32-width//2
        p.oval((x,43,x+width,56),'#bc8b51','#805d4e');p.oval((x,42,x+width-1,54),'#edc26e','#a87d50')
        p.line([(x+2,48),(x+2,46),(x+width//2,44)],'#fae5a1',2)
        if width>6:
            p.poly([(29,50),(29,47),(32,48),(33,50),(35,45),(36,45),(35,50),(32,52)],'#b1874e',None)


def gatehouse():
    p=Cell('witchGate')
    # The pointed hood survives on one side of the burned gatehouse. The same
    # opening stays in the landscape after the sword moves the fallen lintel.
    p.shadow(53)
    for x,slip in [(6,2),(46,0)]:
        p.poly([(x,46),(x+1,27+slip),(x+4,23+slip),(x+10,23),(x+12,28),(x+12,47),(x+8,51),(x+1,49)],'#95818c','#544855')
        p.line([(x+2,46),(x+3,31),(x+5,29)],'#b8a196',2)
        p.poly([(x+3,38),(x+3,32),(x+6,28),(x+9,32),(x+9,38)],'#6c535f','#64505a')
        p.line([(x+5,36),(x+6,31),(x+7,33)],'#e4ad78',2)
    p.poly([(2,29),(5,24),(10,18),(13,10),(16,10),(16,16),(13,20),(16,24),(21,28),(20,31),(13,29),(8,31)],'#715b72','#514653')
    p.line([(5,27),(11,20),(14,14)],'#a18798',2);p.line([(3,29),(9,28),(13,26),(19,29)],'#bf9884')
    p.poly([(41,27),(45,22),(46,16),(48,12),(53,11),(54,7),(57,5),(57,10),(55,15),(54,18),(60,25),(62,27),(61,29),(53,28),(47,30)],'#69566e','#514653')
    p.line([(44,26),(48,19),(49,15),(53,13)],'#9e8090',2);p.line([(44,28),(49,26),(54,25),(60,27)],'#bf9884')
    p.poly([(11,54),(12,35),(17,27),(21,24),(27,22),(30,21),(32,25),(35,23),(40,24),(48,29),(52,37),(52,55),(45,57),(17,57)],'#927985','#584c59')
    p.poly([(16,55),(17,37),(22,30),(29,27),(34,27),(42,31),(47,38),(47,55)],'#4e414d','#60515d')
    for pts,a in [
        ([(12,51),(12,44),(18,43),(18,51)],0), ([(13,42),(14,35),(20,36),(18,42)],1),
        ([(15,34),(19,28),(24,32),(21,36)],0), ([(20,28),(25,25),(28,30),(24,32)],1),
        ([(26,25),(30,23),(31,27),(29,30)],0), ([(35,25),(39,26),(41,30),(35,29)],1),
        ([(41,27),(46,30),(44,34),(40,31)],0), ([(47,31),(50,36),(46,38),(44,35)],1),
        ([(47,39),(51,37),(51,44),(47,45)],0), ([(47,46),(51,45),(52,53),(46,54)],1)]:
        p.poly(pts,['#aa9093','#99828b'][a],'#6e5968');p.line(pts[:2],'#c9ada0')
    for x,y in [(14,48),(47,50),(19,31)]:p.line([(x,y),(x+2,y+1),(x+1,y+3)],'#795f6b')
    for i in range(5):
        x=22-i;y=41+i*3
        p.poly([(x,y),(42+i,y),(43+i,y+2),(x-1,y+2)],['#615260','#73636b','#88756f','#a38a7b','#b9a08a'][i],None)
        p.line([(x,y),(42+i,y)],['#7e6c74','#918079','#a89481','#bca38a','#d4b99a'][i])
    for x in (9,47):
        p.poly([(x,53),(x+5,52),(x+7,54),(x+7,57),(x-1,58),(x-2,56)],'#917a7f','#695a64')
    p=Cell('fallenLintel');p.shadow(40)
    boulders=[(11,50,16,10),(31,49,20,12),(21,54,17,12),(34,56,16,8),(16,57,10,6)]
    for x,y,w,h in boulders:
        p.poly([(x,y-4),(x+2,y-h+3),(x+w//2,y-h),(x+w-3,y-h+2),(x+w,y-5),(x+w-2,y),(x+5,y+1)],'#857483','#564a59')
        p.poly([(x+2,y-5),(x+3,y-h+4),(x+w//2,y-h+1),(x+w-4,y-h+3),(x+w//2,y-4),(x+4,y-3)],'#ac9293',None)
        p.line([(x+3,y-h+4),(x+w//2,y-h+1),(x+w-5,y-h+2)],'#c7a59b')
    p.line([(28,53),(33,50),(38,50)],'#5f4c59',2);p.line([(31,53),(34,51),(38,51)],'#d89d71')
    p=Cell('singedBooks')
    p.poly([(19,52),(24,49),(32,50),(37,48),(43,49),(43,53),(36,56),(30,56),(24,56),(19,55)],'#66565b','#635158')
    p.poly([(20,51),(25,48),(31,49),(32,52),(36,48),(42,48),(40,52),(34,55),(30,54),(24,54)],'#c2a48d','#8c756e')
    p.line([(23,52),(27,50),(30,50)],'#e0c3a0');p.line([(33,53),(37,50),(40,50)],'#826d68')
    p.line([(37,56),(44,55),(46,56)],'#9b7f76')


if __name__=='__main__':
    greenery();furnishings();industry();bakery();gatehouse()
    append_waygoods(Cell)
    atlas=Image.new('RGBA',(8*64,((len(TILES)+7)//8)*64))
    for i,img in enumerate(TILES.values()):atlas.paste(img,(i%8*64,i//8*64))
    atlas.save(DEST,optimize=True)
