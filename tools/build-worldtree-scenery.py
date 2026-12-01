"""Paint native pixel scenery for Butter's six-treasure campaign."""
from pathlib import Path
from PIL import Image, ImageDraw
from worldtree_groves import groves
from worldtree_mistletoe import companion
from worldtree_trail_pieces import trail_sheet
from worldtree_village import village_sheet
from worldtree_story_plates import story_plates
from worldtree_foundry import foundry_sheet
from worldtree_cavern import sheet as cavern_sheet
from worldtree_frontier import standin as frontier_standin, body as frontier_body
from worldtree_highpass import sheet as highpass_sheet
from worldtree_apothecary import sheet as apothecary_sheet
from worldtree_mire import sheet as mire_sheet
from worldtree_switchyard import sheet as switchyard_sheet
from worldtree_spiritbanks import sheet as lakeside_sheet

DEST = Path(__file__).resolve().parents[1] / 'assets/worldtree-elias'
INK = '#614b4c'
BARK = '#755448'
GOLD = '#dea95e'
CREAM = '#f4e0ab'
CELLS = {}


class Pixel:
    def __init__(self, w=96, h=96):
        self.image = Image.new('RGBA', (w, h))
        self.d = ImageDraw.Draw(self.image)

    def poly(self, points, color, edge=None):
        self.d.polygon(points, fill=color, outline=edge)

    def line(self, points, color, width=1):
        self.d.line(points, fill=color, width=width, joint='curve')

    def oval(self, bounds, color, edge=None):
        self.d.ellipse(bounds, fill=color, outline=edge)

    def box(self, bounds, color, edge=None):
        self.d.rectangle(bounds, fill=color, outline=edge)

    def paste(self, other, xy):
        self.image.alpha_composite(other, xy)


def new(name):
    p=Pixel()
    CELLS[name]=p.image
    return p


def shadow(p, width=26, y=85):
    p.oval((48-width//2,y-2,48+width//2,y+2),(56,45,49,66))


def rock(p,x,y,w,h,shade,mid,light,ink):
    points=[(x,y-h//3),(x+w//7,y-h*2//3),(x+w*2//5,y-h),(x+w*3//4,y-h+1),(x+w-2,y-h//2),(x+w,y-3),(x+w*4//5,y),(x+w//4,y)]
    p.poly(points,shade,ink)
    p.poly([(x+2,y-h//3),(x+w//6,y-h*2//3),(x+w*2//5,y-h+2),(x+w*2//3,y-h+2),(x+w*3//4,y-h//2),(x+w//2,y-h//3),(x+w//4,y-2)],mid)
    p.line([(x+w//5,y-h*2//3),(x+w*2//5,y-h+2),(x+w*3//5,y-h+2)],light)


def jewel(p,x,y,r,base,light,edge=INK):
    p.poly([(x,y-r),(x+r-1,y),(x,y+r),(x-r+1,y)],base,edge)
    p.line([(x-r+2,y),(x,y-r+2),(x,y)],light)


def roof(p,x,y,w,h):
    left,right=x-w//2,x+w//2
    p.poly([(left,y-1),(left+5,y-4),(x-5,y-h+8),(x,y-h),(x+6,y-h+9),(right-5,y-4),(right,y-1),(right-1,y+3),(left+1,y+3)],'#35605b',INK)
    p.poly([(left+3,y-1),(x-1,y-h+3),(x+3,y-h+8),(x+7,y-2)],'#51876f')
    p.poly([(x,y-h+3),(x+5,y-h+9),(right-4,y-1),(x+8,y-2)],'#447668')
    for level in [0.38,0.64,0.85]:
        yy=int(y-h+h*level)
        half=int(w*.44*level)
        p.line([(x-half,yy),(x-2,yy+2),(x+half,yy+1)],'#325e59')
        p.line([(x-half+1,yy-1),(x-4,yy+1)],'#80a17b')
        for k in range(x-half+4,x+half-1,8):
            p.line([(k,yy+2),(k-1,yy+4)],'#37665b')
    p.line([(left,y),(x-4,y+1),(right-1,y)],'#ccad78',2)


def lancet(p,x,y,w,h,glass='#76aca5'):
    # y is the sill. The pointed head belongs to the surrounding stonework.
    half=w//2
    p.poly([(x-half-2,y+1),(x-half-2,y-h//2),(x-half,y-h+5),(x,y-h-2),(x+half,y-h+5),(x+half+2,y-h//2),(x+half+2,y+1)],'#bdab91',INK)
    p.poly([(x-half,y-1),(x-half,y-h//2),(x-half+2,y-h+5),(x,y-h+1),(x+half-2,y-h+5),(x+half,y-h//2),(x+half,y-1)],glass,'#6b716a')
    p.line([(x,y-h+4),(x,y-1)],'#e6d7ac')
    p.line([(x-half+1,y-5),(x+half-1,y-5)],'#dfd1aa')
    p.box((x-half-2,y,x+half+2,y+2),'#d9c9ae')


def palace():
    p=new('palace');shadow(p,29)
    # Rear wings sit up on the terrace; only the front doorway extends to Butter's feet.
    for x in (17,78):
        p.box((x-8,38,x+8,63),'#ddc8a6',INK)
        p.poly([(x-6,39),(x-2,40),(x-2,62),(x-6,62)],'#f7e4bf')
        roof(p,x,38,24,18);lancet(p,x,56,5,12)
        p.box((x-9,61,x+9,64),'#ad967e',INK)
    p.poly([(21,39),(67,37),(74,43),(73,67),(59,68),(56,80),(39,80),(37,68),(20,66)],'#dcbd98',INK)
    p.box((25,43,68,63),'#f3ddb4')
    for x in (29,66):lancet(p,x,59,5,12)
    roof(p,47,42,72,33)
    p.line([(47,11),(47,3)],'#856746',2)
    p.poly([(48,2),(58,4),(54,7),(48,8)],'#db99a0',INK)
    p.poly([(31,65),(31,51),(37,43),(48,37),(60,43),(66,52),(64,65),(60,65),(60,82),(36,82),(36,65)],'#ddbc93',INK)
    p.poly([(32,51),(48,38),(64,51),(61,54),(48,45),(35,55)],'#f6dfac',INK)
    p.poly([(34,52),(48,41),(61,51),(58,51),(48,45),(38,53)],'#c99061')
    jewel(p,48,47,4,'#c68a8c','#ffe3aa')
    p.poly([(38,79),(38,63),(40,59),(48,54),(55,58),(58,63),(58,79)],'#775f58',INK)
    p.poly([(41,78),(41,64),(44,60),(48,58),(53,61),(55,64),(55,78)],'#9a7560')
    p.line([(48,59),(48,78)],INK);p.oval((49,69,51,71),GOLD)
    for x in (35,58):
        p.box((x,60,x+3,78),'#f7e7c6','#bca484');p.box((x-1,78,x+4,80),'#d2bd96')
    p.poly([(35,80),(60,80),(63,84),(60,86),(35,86),(32,84)],'#bfa78a',INK)
    p.line([(35,82),(60,82)],CREAM)


def chapel():
    p=new('chapel');shadow(p,25)
    p.poly([(19,61),(22,47),(25,44),(26,28),(29,24),(32,29),(32,34),(46,19),(49,11),(53,20),(68,35),(69,27),(72,23),(75,28),(75,46),(79,50),(81,62),(67,65),(60,66),(59,80),(37,80),(35,65)],'#c4c7bb','#566368')
    p.poly([(24,60),(26,45),(29,44),(30,34),(32,37),(32,61)],'#dfe1c9')
    p.poly([(65,61),(66,35),(70,38),(72,32),(73,45),(77,58)],'#949f9c')
    p.poly([(29,44),(48,16),(68,43),(64,46),(48,24),(33,46)],'#91a59c','#596867')
    p.line([(31,43),(48,19),(61,38)],'#f2e1bb',2)
    p.poly([(35,46),(48,29),(62,46),(61,71),(36,71)],'#eee4c6','#a59e8d')
    p.oval((39,36,57,55),'#987f68','#697476');p.oval((41,38,55,53),'#83b7ac','#727f72')
    p.line([(48,51),(48,40),(51,43),(48,47),(44,43)],'#f1d591',2)
    p.line([(42,46),(46,47),(48,49),(53,45)],'#d8e6c7')
    for x in (29,70):lancet(p,x,57,4,14)
    lancet(p,48,75,15,20,'#78897e')
    p.box((39,76,57,80),'#9c9e92','#707970')
    p.poly([(38,79),(58,79),(62,84),(60,86),(36,86),(34,84)],'#c8c4ad','#788074')
    p.line([(37,82),(59,82)],'#f3e5c4')
    p.line([(48,18),(48,6),(45,4)],'#ae8a56',2)
    p.poly([(48,10),(50,5),(55,2),(54,7)],'#c9b275','#897549')


def ruin():
    p=new('rubble');shadow(p,29)
    basalt=('#675b69','#897884','#ae9590','#514653')
    p.poly([(16,66),(15,55),(21,49),(21,38),(30,34),(31,24),(36,27),(41,21),(46,29),(54,22),(58,30),(66,30),(69,40),(77,44),(79,59),(75,65),(61,67),(59,80),(37,82),(34,68)],'#746574',basalt[-1])
    p.poly([(17,50),(25,39),(26,33),(34,28),(35,22),(40,26),(44,19),(41,32),(35,36),(30,45)],'#685369',basalt[-1])
    p.poly([(43,31),(46,23),(50,27),(58,20),(56,29),(62,28),(72,38),(75,43),(64,41)],'#8e707a','#564653')
    p.line([(18,51),(28,42),(34,39)],'#aa938d',2)
    p.poly([(30,68),(30,54),(36,42),(48,36),(59,41),(65,51),(63,68)],'#423c4b')
    arch=[[(24,66),(24,55),(31,54),(33,65)],[(25,54),(28,47),(35,49),(32,54)],[(28,46),(34,39),(40,44),(36,48)],[(35,38),(42,34),(46,40),(40,44)],[(46,34),(53,34),(54,41),(47,40)],[(55,36),(62,41),(59,47),(54,42)],[(63,43),(68,49),(65,54),(59,48)]]
    for i,b in enumerate(arch):
        p.poly(b,basalt[i%2],basalt[-1]);p.line(b[:2],basalt[2])
    p.line([(44,30),(42,35),(46,38),(42,44)],'#544350')
    for xy in [(21,70,19,11),(49,69,26,14),(32,78,18,14),(41,85,22,12),(54,80,10,7)]:
        rock(p,*xy,*basalt)
    p.line([(52,74),(55,72),(58,72)],'#da9b75')
    p.line([(27,56),(30,53)],'#b89176')


def pointer():
    p=new('sign');shadow(p,21)
    p.poly([(44,85),(45,63),(44,54),(45,48),(49,47),(51,50),(51,68),(50,84),(47,87)],'#927353','#64574e')
    p.line([(47,64),(47,81),(46,84)],'#c6a377',2)
    p.poly([(29,54),(32,52),(53,52),(63,57),(62,59),(55,64),(30,64),(29,61)],'#b78c61','#6c594e')
    p.poly([(31,54),(53,54),(59,57),(55,59),(32,60)],'#d2aa76')
    p.line([(33,55),(45,55)],'#eed3a0')
    p.line([(40,59),(54,58),(50,56)],'#897155')
    p.poly([(60,66),(42,64),(33,67),(32,69),(39,74),(59,75)],'#889d82','#675f50')
    p.line([(37,68),(42,66),(56,68)],'#bfc6a0')
    p.line([(40,70),(50,70)],'#687c67')
    for x,y in [(47,55),(47,68)]:
        p.box((x,y,x+1,y+2),'#746653');p.d.point((x,y),fill='#e5ce96')
    p.line([(34,84),(39,83),(42,84)],'#a4a57f')


def cairn():
    p=new('foot');shadow(p,24)
    pal=('#788878','#9da792','#c7c8a1','#606e65')
    rock(p,33,84,29,11,*pal);rock(p,38,76,20,10,*pal);rock(p,42,68,12,7,*pal)
    p.line([(47,69),(45,50)],BARK,3)
    p.poly([(46,51),(57,50),(54,54),(59,55),(47,58)],'#77a596','#596f69')
    p.line([(47,52),(54,52)],'#c3d1a2')


def marsh():
    p=new('marsh');shadow(p,28)
    p.poly([(34,80),(57,77),(62,81),(57,85),(38,86)],'#908273',INK)
    p.line([(39,82),(57,80)],'#c2a486',2)
    p.poly([(43,81),(43,58),(39,55),(40,51),(45,56),(46,48),(50,47),(50,55),(57,51),(60,52),(55,58),(50,60),(49,80)],'#7e725d','#565b54')
    p.line([(46,77),(46,60)],'#bba078',2)
    p.line([(58,54),(58,61)],'#5e5b5a')
    p.poly([(54,62),(58,59),(62,62),(62,69),(58,73),(54,69)],'#90c0ad','#535c62')
    p.line([(57,63),(57,68),(59,69)],'#e3ead1',2)
    for x,y in ((35,71),(38,76),(56,79)):
        p.line([(x,y+8),(x-1,y-3)],'#677d67');p.line([(x-1,y-1),(x-2,y-6)],'#9e805e',2)


def falls():
    p=new('falls');shadow(p,23)
    pal=('#708780','#96a69a','#c5c6a4','#596b69')
    rock(p,32,85,32,13,*pal);rock(p,37,76,24,23,*pal)
    p.line([(41,65),(46,60),(50,63),(55,62)],'#ded6a8',2)
    for x,y in ((46,65),(50,66),(54,65)):
        p.line([(x,y),(x-1,y+5),(x-2,y+8)],'#598e96',2)
    p.line([(36,79),(43,78)],'#adbb97')


def headframe():
    p=new('hoist');shadow(p,30)
    # Main blue steel pier, winch drum and the pulley that feeds the descent.
    p.poly([(37,79),(43,47),(46,43),(51,46),(45,80)],'#738f8d','#4a5d62')
    p.poly([(48,45),(52,44),(64,77),(59,79)],'#638080','#4a5d62')
    p.line([(39,74),(49,65),(45,57),(56,58)],'#acb49e',2)
    p.poly([(36,78),(63,76),(66,80),(61,86),(37,86),(33,82)],'#8a8070',INK)
    p.box((37,77,58,82),'#b6966f','#73635b')
    p.poly([(30,45),(35,40),(58,38),(66,40),(65,45),(33,49)],'#bc8b62',INK)
    p.line([(34,42),(60,40)],'#e6c28c',2)
    p.line([(34,46),(34,59),(36,62)],'#5c5f5f')
    p.line([(36,59),(37,62),(35,65),(32,64)],'#978873',2)
    for x,y,r in ((47,44,7),(48,72,9)):
        p.oval((x-r,y-r,x+r,y+r),'#6e746c',INK);p.oval((x-r+2,y-r+2,x+r-2,y+r-2),'#9e8a6b','#c8b28b')
        p.line([(x-r+3,y),(x+r-3,y)],'#605e59',2);p.line([(x,y-r+3),(x,y+r-3)],'#605e59',2);p.oval((x-1,y-1,x+1,y+1),CREAM)
    p.box((53,72,59,78),'#c58b61',INK);p.line([(60,77),(60,71)],'#d7ab79')
    for x in (38,57):p.box((x,81,x+2,83),'#e4b970')


def canopy(p,x,y,scale,colors,mirror=False):
    # Three overlapping masses with broken leaf edges, lit from the upper left.
    dark,shade,leaf,light=colors
    def at(points):
        return [(round(x+(a if not mirror else 38-a)*scale),round(y+b*scale)) for a,b in points]
    edge=[(0,15),(2,12),(1,9),(5,6),(8,6),(9,3),(14,2),(16,3),(19,0),(26,1),(29,4),(32,4),(35,8),(34,10),(38,13),(37,17),(38,19),(34,23),(29,24),(27,26),(22,25),(18,27),(14,25),(10,26),(7,23),(3,23),(3,20),(0,19)]
    p.poly(at(edge),shade,dark)
    p.poly(at([(2,15),(4,11),(7,10),(6,8),(11,7),(13,4),(17,5),(20,2),(25,3),(28,6),(31,6),(32,9),(29,10),(31,13),(27,16),(23,15),(20,19),(16,18),(13,20),(9,17),(6,18)]),leaf)
    p.poly(at([(5,12),(8,9),(12,9),(13,6),(16,6),(18,8),(16,10),(12,11),(10,14),(7,14)]),light)
    p.line(at([(20,5),(23,4),(26,5)]),light)
    p.line(at([(22,21),(25,19),(29,20)]),dark)
    p.line(at([(7,20),(10,21),(12,20)]),shade)


def tower():
    p=new('witchspire');p.poly([(34,82),(34,53),(32,50),(40,44),(54,45),(60,50),(59,82)],'#8b6c79','#564756')
    p.poly([(25,56),(31,49),(35,43),(41,36),(41,29),(36,25),(32,25),(36,20),(44,19),(48,22),(48,27),(52,32),(55,41),(68,53),(64,56),(51,52),(39,56),(31,58)],'#77586e','#504456')
    p.poly([(28,54),(39,42),(43,34),(44,27),(41,23),(36,23),(40,21),(44,21),(47,24),(47,29),(48,34),(45,41),(43,47)],'#a27a85')
    p.line([(29,55),(40,52),(49,50),(59,53)],'#c29883',2)
    p.poly([(44,72),(44,62),(48,58),(52,62),(52,71)],'#e2aa76','#604e58')
    p.line([(48,61),(48,70)],'#a97969');p.box((34,78,59,82),'#715e69','#584c58')


def tank():
    p=new('tank');shadow(p,41)
    for x in (31,58):
        p.poly([(x,78),(x+3,60),(x+6,60),(x+5,82),(x,84),(x-3,82)],'#758784','#536266')
    p.line([(32,78),(63,62)],'#617774',3);p.line([(35,62),(59,76)],'#788c85',2)
    p.box((32,35,64,63),'#829892','#53636a')
    p.box((35,36,41,60),'#a4b1a1');p.box((59,36,63,62),'#657f80')
    p.oval((32,56,64,68),'#6f8582','#52626a');p.box((33,53,63,59),'#83978e')
    p.oval((31,29,65,41),'#bac1ab','#627878');p.oval((37,31,60,37),'#8eaaa0','#728781')
    for y in (43,54):
        p.line([(32,y),(38,y+2),(56,y+3),(64,y)],'#596f70',2)
    p.box((46,24,51,33),'#758d88','#59696c');p.oval((43,22,53,25),'#c6bd9f','#657875')
    p.line([(64,42),(69,44),(69,61),(74,64)],'#596d70',4);p.line([(65,41),(70,43)],'#bfad91')


def pipes():
    p=new('pipes');shadow(p,35)
    for x,y in ((28,77),(38,83),(36,72)):
        p.poly([(x,y-8),(x+19,y-16),(x+24,y-13),(x+25,y-6),(x+5,y+3),(x,y)],'#889990','#5e6c69')
        p.line([(x+3,y-8),(x+20,y-14)],'#b7b8a0',2)
        p.oval((x-2,y-8,x+7,y+3),'#b29f84','#586868');p.oval((x,y-6,x+5,y),'#5b6463')
    p.line([(46,64),(53,71),(56,76)],'#a17c5c',3)


def slingshot():
    p=new('sling')
    p.poly([(30,39),(35,36),(39,38),(40,44),(43,53),(48,58),(52,54),(57,42),(58,35),(62,33),(67,36),(66,44),(61,55),(55,64),(52,67),(52,81),(49,85),(43,84),(40,81),(42,66),(38,59),(33,51)],'#99674b',INK)
    p.line([(34,40),(36,48),(41,56),(46,60)],'#e3b47c',3)
    p.line([(62,37),(60,45),(56,54)],'#efc389',2)
    p.line([(34,36),(44,41),(48,43),(55,38),(62,34)],'#65494c',2)
    p.poly([(43,39),(48,40),(52,39),(51,44),(47,46),(43,44)],'#a86e64',INK)
    p.line([(44,42),(48,43)],'#dbab85',2)
    for y in (68,72,76):
        p.line([(42,y),(51,y-2)],'#805756',3);p.line([(43,y-1),(50,y-3)],'#d1987a',2)
    p.line([(44,81),(49,80)],'#d2a16c',2)
    for x,y in ((32,39),(60,35)):p.line([(x,y+1),(x+5,y+3)],'#e7ac88',2)


def machine_parts():
    p=new('drum');shadow(p,29)
    p.poly([(30,77),(49,72),(65,77),(64,84),(48,87),(30,83)],'#78796d',INK)
    p.poly([(34,80),(35,69),(40,66),(52,66),(61,75),(59,81),(44,83)],'#9c8b72',INK)
    p.line([(31,80),(42,83),(62,80)],'#c4b49a')
    p.oval((36,62,52,79),'#827568',INK);p.poly([(44,64),(54,61),(58,74),(49,79),(45,77)],'#a18b6b',INK)
    for x in (45,48,51):p.line([(x,64),(x+4,75)],'#735f54',2)
    p.oval((50,60,63,76),'#ac8669','#654f4d');p.oval((52,62,60,73),'#78847a','#e2bd88')
    p.oval((55,66,58,69),'#e4c592')
    p=new('cart');shadow(p,28)
    p.poly([(29,64),(33,61),(58,60),(66,64),(61,77),(56,80),(36,80)],'#7b6960',INK)
    p.poly([(31,64),(35,62),(57,62),(63,64),(58,67),(36,68)],'#524b50','#bba387')
    p.poly([(32,69),(59,68),(57,77),(38,77)],'#a38064','#655652')
    p.line([(34,70),(58,70)],'#d4ad80');p.line([(39,73),(55,73)],'#8c6c57')
    for x in (36,54):
        p.poly([(x,69),(x+3,69),(x+3,77),(x+1,78)],'#77847b')
        p.box((x+1,70,x+2,71),'#edd29b')
    p.line([(32,66),(37,68),(60,66),(64,64)],'#c2baa0',2)
    p=new('leverbase')
    p.poly([(31,77),(48,71),(64,76),(64,82),(48,86),(31,82)],'#7c786b',INK)
    p.poly([(33,76),(49,72),(62,76),(48,81)],'#b9ab8b',INK)
    p.oval((40,72,54,79),'#7c6959',INK);p.line([(42,75),(51,75)],'#b59672')
    for x,y in ((35,78),(60,77),(48,82)):p.box((x,y,x+1,y+1),'#e1c392')
    p=new('weight')
    p.oval((43,62,53,73),'#a59171',INK);p.oval((46,64,50,69),'#57565a')
    p.poly([(39,72),(56,71),(61,78),(60,82),(55,85),(38,84),(35,80)],'#858982',INK)
    p.poly([(38,76),(41,73),(54,73),(56,76),(55,81),(38,81)],'#a6a696')
    p.line([(37,80),(54,81),(60,78)],'#6d726e',2)
    p=new('plate')
    p.poly([(29,60),(33,57),(63,57),(67,61),(66,81),(62,85),(32,85),(28,81)],'#7f7769',INK)
    p.poly([(31,61),(34,59),(62,59),(64,62),(63,79),(60,82),(34,82),(31,79)],'#c4a071','#695e58')
    p.poly([(35,63),(60,63),(60,77),(57,79),(36,78)],'#938568','#bfb18b')
    for x in (32,61):
        for y in (61,79):p.box((x,y,x+1,y+1),'#eed8a0')
    p.poly([(48,63),(56,69),(51,69),(51,75),(45,75),(45,69),(40,69)],'#e9cea0','#7c694f')


def make_cast():
    # Keep the campaign's approved Erpin and Uros poses at their original pixels.
    plush=DEST.parent/'worldtree-plush'
    erpin=Image.open(plush/'cast-turns.webp').convert('RGBA')
    im=Image.new('RGBA',(256,464))
    for pose,old_row in enumerate((0,16,24)):
        for i,face in enumerate(('down','left','right','up')):
            im.paste(companion(face,pose),(64*i,64*pose))
            cell=(64*i,64*old_row,64*(i+1),64*(old_row+1))
            im.paste(erpin.crop(cell),(i*64,192+pose*64))
    for i,face in enumerate(('down','left')):
        im.paste(frontier_standin(face),(i*80,384))
    im.paste(frontier_body('down',0).resize((80,80),Image.Resampling.BOX),(160,384))
    im.save(DEST/'journey-cast.webp',lossless=True,method=6)


def pane(n):
    p=Pixel(288,100)
    if n==0:
        p.box((0,0,287,99),'#69505a')
        p.oval((15,-109,270,62),'#92705f','#534651');p.oval((29,-108,260,54),'#a78069','#6d565c')
        p.line([(0,17),(28,26),(82,35),(146,38),(218,33),(287,16)],'#d7ae7d',3)
        for x in (-12,42,107,177,241):
            p.poly([(x,80),(x,38),(x+4,31),(x+18,24),(x+34,24),(x+48,31),(x+50,39),(x+50,80)],'#826450','#59484c')
            p.poly([(x+5,77),(x+5,40),(x+9,33),(x+19,29),(x+31,29),(x+42,34),(x+45,40),(x+45,77)],'#584852')
            if x==107:
                p.oval((x+17,29,x+32,45),'#bc9768','#674e51');jewel(p,x+24,36,6,'#ebbb75','#ffdd97')
            else:
                for j in range(2):
                    for k in range(7):
                        xx=x+8+5*k;yy=53+15*j;hh=5+(k*3+j)%5;col=['#977967','#ab8771','#77877d','#987379'][(k+j+x)%4]
                        p.box((xx,yy-hh,xx+3,yy),col)
                        if k%3==0:p.line([(xx,yy-2),(xx+2,yy-2)],'#c4a57c')
                    p.box((x+5,54+15*j,x+44,56+15*j),'#af8a68','#766153')
            p.box((x,77,x+50,81),'#8e725a','#594950')
        p.poly([(0,78),(288,78),(288,100),(0,100)],'#a18673')
        for x in (-56,-4,54,137,201,265,337):p.line([(143+(x-143)*.64,78),(x,100)],'#887366')
        p.line([(0,87),(287,87)],'#b19880')
        # The open volume is the center of the summoning.
        p.poly([(87,91),(137,84),(179,89),(153,95),(103,98)],'#786761')
        p.poly([(97,80),(151,78),(159,83),(157,88),(146,89),(145,96),(140,97),(138,89),(109,90),(108,96),(103,97),(103,89),(96,86)],'#795e53','#53464d')
        p.poly([(99,79),(119,75),(128,77),(139,73),(154,76),(156,80),(131,84),(123,84),(101,83)],'#d9bc8e','#795b53')
        p.line([(104,79),(118,77),(126,80),(138,76),(149,76)],'#f0d7a0',2)
    elif n==1:
        p.box((0,0,287,99),'#665168')
        for y,c in [(19,'#806072'),(35,'#976e77'),(51,'#b1837e')]:p.box((0,y,287,99),c)
        for i,x in enumerate((-9,12,37,61,83,113,140,165,194,217,244,274)):
            y=49+(i*7)%11
            p.poly([(x,y+16),(x+2,y),(x+5,y-3),(x+9,y-15),(x+8,y-22),(x+12,y-20),(x+15,y-14),(x+14,y-9),(x+22,y+1),(x+21,y+17)],'#776273')
        p.poly([(0,58),(45,56),(89,62),(120,53),(146,55),(183,46),(220,52),(287,45),(287,99),(0,99)],'#756071')
        for x,y,w,h in [(-10,88,49,33),(35,81,37,26),(72,76,36,24),(170,73,34,22),(209,82,41,31),(248,90,52,40)]:
            p.poly([(x+5,y+10),(x+6,y-h//2),(x+w-6,y-h//2),(x+w-5,y+10)],'#9f7779','#5d4b5c')
            p.poly([(x,y-h//2),(x+7,y-h//2-6),(x+w//2,y-h-5),(x+w//2-2,y-h-10),(x+w//2-7,y-h-10),(x+w//2-5,y-h-14),(x+w//2+2,y-h-14),(x+w//2+6,y-h-9),(x+w//2+4,y-h-2),(x+w-7,y-h//2-5),(x+w,y-h//2+2),(x+w-8,y-h//2+4),(x+w//2,y-h//2+1),(x+6,y-h//2+4)],'#72536c','#524251')
            p.line([(x+2,y-h//2),(x+w//2,y-h//2-2),(x+w-2,y-h//2+1)],'#c19080',2)
            p.oval((x+w//2-4,y-h//2+6,x+w//2+3,y-h//2+15),'#edbc7a','#7a575d')
        p.poly([(91,99),(129,77),(147,72),(162,74),(145,85),(165,99)],'#bb9183')
        for x,y,h in [(26,73,12),(57,61,16),(88,65,8),(211,58,13),(238,74,9),(266,53,21)]:
            flame(p,x,y,h)
        for i in range(18):
            x=(17+37*i)%288;y=(i*11)%51
            p.line([(x,y),(x+1,y-2)],'#e4a375' if i%3 else '#c18d81')
    else:
        p.box((0,0,287,99),'#b0c4ae');p.box((0,37,287,99),'#c5ccb1')
        for x,y in [(-20,29),(25,23),(65,32),(84,19),(119,27),(139,14),(174,25),(199,18),(242,25),(271,16)]:
            p.poly([(x-13,63),(x+2,y+7),(x+15,y-2),(x+25,y+5),(x+46,60)],'#91aaa0')
        p.poly([(0,54),(48,48),(78,53),(115,49),(151,55),(184,47),(221,40),(258,40),(287,35),(287,99),(0,99)],'#93a68b')
        p.poly([(96,99),(136,77),(178,67),(198,55),(223,48),(239,49),(209,60),(198,70),(163,83),(149,99)],'#d4bf97')
        for x,y,s in [(165,45,.7),(207,37,.7),(256,37,.82),(235,36,.62)]:
            canopy(p,x,y,s,('#688779','#7e9784','#9cae8a','#b5bd94'))
        p.poly([(0,0),(90,0),(93,9),(79,17),(69,35),(63,46),(52,53),(56,66),(74,81),(89,86),(84,100),(0,100)],'#665b69')
        p.poly([(0,0),(58,0),(66,15),(53,24),(39,46),(42,61),(50,75),(38,71),(24,50),(21,27),(0,25)],'#4c4857')
        p.poly([(0,83),(36,76),(72,81),(107,86),(134,96),(155,100),(0,100)],'#a28c81')
        for x,y in [(23,80),(62,89),(81,90)]:
            rock(p,x,y,18,9,'#756470','#938079','#bb9f89','#605461')
        p.line([(59,1),(68,9),(71,13),(66,18)],'#b09a8c',2)
        canopy(p,254,-10,1.2,('#657969','#748c70','#92a57a','#b3b385'))
    return p.image


def flame(p,x,y,h):
    w=int(h*.6)
    p.poly([(x-w//2,y),(x-w//2-2,y-4),(x-w//3,y-h+5),(x-1,y-h//2),(x+2,y-h-2),(x+4,y-h+3),(x+3,y-h//2),(x+w//2,y-h//2-2),(x+w//2+1,y-3),(x+2,y+1)],'#d98266','#a66a6b')
    p.poly([(x-3,y),(x-1,y-5),(x+1,y-3),(x+3,y-h//2),(x+5,y-2),(x+2,y)],'#f4bc79')


def build():
    palace();chapel();ruin();pointer();cairn();marsh();falls();headframe()
    tower();tank();pipes();slingshot();machine_parts()
    groves(new)
    order=('palace chapel rubble sign foot marsh falls hoist orchard oak fir hedge ashfir snag heath basalt '
           'limestone witchspire tank pipes sling drum cart leverbase weight plate oakLean orchardLow youngOak '
           'firLean ashLean splitSnag alder hedgeBloom basaltLow limeLow').split()
    assert len(order)==len(CELLS) and set(order)==set(CELLS)
    atlas=Image.new('RGBA',(8*96,((len(order)+7)//8)*96))
    for i,name in enumerate(order):atlas.paste(CELLS[name],((i%8)*96,(i//8)*96))
    atlas.save(DEST/'journey-scenery.png',optimize=True)
    village_sheet(Pixel,DEST)
    trail_sheet(Pixel,DEST)
    foundry_sheet(Pixel,DEST)
    cavern_sheet(Pixel,DEST)
    lakeside_sheet(Pixel,DEST)
    switchyard_sheet(Pixel,DEST)
    mire_sheet(Pixel,DEST)
    apothecary_sheet(Pixel,DEST)
    highpass_sheet(Pixel,DEST)
    make_cast()
    story_plates(Pixel,DEST)
    opening=Image.new('RGB',(288,300))
    for n in range(3):opening.paste(pane(n),(0,n*100))
    opening.save(DEST/'journey-opening.png',optimize=True)


if __name__=='__main__':build()
