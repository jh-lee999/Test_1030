"""Native-scale cellar hardware, living roots and the Frontier Uros action sheet."""
from math import cos, sin, pi
from pathlib import Path
from PIL import Image, ImageDraw

DEST = Path(__file__).resolve().parents[1] / 'assets' / 'worldtree-elias'
STONE = '#8a8993'
PALE = '#c5bdab'
CUT = '#57535e'
DARK = '#504550'
BARK = '#796468'
FIBER = '#a68779'
GREEN = '#93ac80'
LIGHT = '#e3d3a8'


class Piece:
    def __init__(self):
        self.image = Image.new('RGBA', (96, 96))
        self.d = ImageDraw.Draw(self.image)

    def poly(self, points, color, edge=None):
        self.d.polygon(points, fill=color, outline=edge)

    def line(self, points, color, width=1):
        self.d.line(points, fill=color, width=width, joint='curve')

    def oval(self, box, color, edge=None):
        self.d.ellipse(box, fill=color, outline=edge)

    def shadow(self, w, y=81):
        self.oval((48-w, y-3, 48+w, y+3), (49, 44, 55, 75))

    def frond(self, x, y, dx, dy, color, edge):
        self.poly([(x, y), (x+dx*.28-dy*.20, y+dy*.28+dx*.20),
                   (x+dx*.66-dy*.16, y+dy*.66+dx*.16), (x+dx, y+dy),
                   (x+dx*.65+dy*.2, y+dy*.65-dx*.2), (x+dx*.24+dy*.16, y+dy*.24-dx*.16)], color, edge)


def masonry(p, x, y, w, h):
    p.poly([(x, y+2),(x+4, y),(x+w-4, y),(x+w, y+2),(x+w-1, y+h-2),
            (x+w-5, y+h),(x+2, y+h-1),(x, y+h-4)], STONE, CUT)
    p.line([(x+2,y+2),(x+w-4,y+1)], PALE)
    p.line([(x+3,y+h-2),(x+w-3,y+h-2)], '#74727c')


def spring(p):
    p.shadow(27)
    masonry(p, 25, 73, 47, 8)
    p.poly([(30,71),(30,48),(35,39),(45,33),(50,32),(60,38),(67,47),(67,71)], STONE, CUT)
    p.poly([(36,68),(36,50),(40,43),(48,38),(58,46),(61,51),(61,68)], '#575968', CUT)
    p.line([(33,58),(34,48),(40,40),(48,35),(57,40)], PALE,2)
    p.line([(62,48),(65,50),(65,66)], '#aba5a1')
    p.oval((36,67,61,77),'#696d77',CUT)
    p.oval((38,69,59,74),'#789499')
    p.line([(47,48),(44,52),(43,56),(47,59),(51,56),(51,52),(48,48)], '#a8afa8')
    p.line([(47,57),(47,62),(46,64)], '#809795',2)
    p.oval((44,60,50,62),'#514f59')
    p.line([(42,72),(48,71),(54,72)], '#9caaa1')


def valve(p):
    p.shadow(21)
    p.oval((26,68,70,83),'#706c74',CUT)
    p.oval((28,65,68,78),'#aaa89e',CUT)
    p.oval((35,66,61,74),'#797980')
    for i in range(7):
        a=i*pi/3.5
        x=48+cos(a)*15;y=70+sin(a)*4
        p.line([(x,y),(x+2,y-1)], PALE)
    p.poly([(39,69),(39,58),(43,53),(54,52),(58,57),(58,70),(50,73),(43,72)], '#98928a', CUT)
    p.line([(41,60),(45,57),(53,56)],PALE,2)
    p.line([(52,61),(54,60),(54,69)], '#635f68',2)


def cup(p):
    p.shadow(17)
    masonry(p, 35, 75, 26, 7)
    p.poly([(38,74),(44,68),(45,62),(51,61),(53,68),(59,74),(56,77),(41,77)], '#a19b8f', CUT)
    p.poly([(31,59),(36,67),(45,70),(52,70),(60,66),(65,60)], '#9c9c93',CUT)
    p.oval((31,54,65,64), '#b9b4a4', CUT)
    p.oval((35,57,61,62),'#73747a')
    p.line([(33,60),(38,63),(47,64)], '#d4c7a9')


def roots(p, live=False):
    p.shadow(27)
    body=[(18,81),(24,77),(32,74),(37,68),(39,59),(38,55),(36,51),(37,41),
          (41,35),(49,32),(57,34),(62,40),(63,47),(60,53),(59,62),(62,70),
          (67,74),(77,76),(82,81),(74,80),(67,79),(70,83),(65,83),(57,80),
          (54,77),(52,82),(48,85),(46,84),(47,80),(44,81),(38,84),(35,84),
          (38,78),(31,80),(27,82)]
    p.poly(body, '#776465' if not live else '#837566', DARK)
    p.poly([(37,76),(42,68),(44,59),(42,51),(44,40),(48,35),(49,46),(48,55),(49,64),(46,70)], '#a68b75')
    p.line([(21,80),(33,77),(41,70),(43,64)], FIBER,2)
    p.line([(51,76),(53,67),(52,61),(55,52),(56,42)], '#584c52',2)
    p.line([(75,79),(63,76),(57,69),(56,63)], '#ad917d',2)
    p.poly([(36,44),(39,37),(44,33),(51,32),(59,35),(63,41),(59,46),(50,49),(42,48)],'#b5a087',DARK)
    p.line([(39,43),(43,38),(50,35),(56,37),(60,41),(56,44),(50,45),(45,44),(45,40),(51,38),(55,40)],'#8c7368')
    p.line([(47,44),(50,41),(55,41)],'#d3b792')
    if live:
        p.line([(56,60),(63,54),(67,48),(69,44)],'#6e775e',2)
        p.frond(65,51,12,-7,GREEN,'#697b61')
        p.frond(68,47,-4,-9,'#b9c08b','#758563')


def gate(p):
    p.shadow(34)
    for side in [-1,1]:
        def mirror(pts): return [(48+side*x,y) for x,y in pts]
        p.poly(mirror([(0,76),(6,68),(10,60),(10,55),(13,47),(18,44),(20,37),(20,32),(23,32),
                       (25,39),(22,47),(27,49),(31,44),(34,42),(32,50),(25,55),(21,56),(17,64),
                       (12,70),(18,73),(26,71),(30,72),(24,76),(17,78),(9,76),(3,79)]), BARK,DARK)
        p.line(mirror([(2,75),(12,65),(15,56),(21,51),(22,47)]),FIBER,2)
        p.line(mirror([(13,69),(17,74),(24,74)]),'#a88071')
    p.line([(29,65),(36,60),(46,60),(55,55),(65,52)], '#965967',2)
    p.line([(36,60),(42,59),(45,59)], '#dba17f')


def winch(p):
    p.shadow(25)
    for x in [32,58]:
        masonry(p,x-3,74,11,7)
        p.poly([(x,76),(x,51),(x+3,45),(x+6,47),(x+5,76)],BARK,DARK)
    p.oval((28,54,39,70),'#aa9380',DARK)
    p.poly([(33,54),(56,51),(61,55),(61,65),(35,69)],'#927969',DARK)
    for x in [36,40,44,48,52,56]:p.line([(x,55),(x+2,61),(x,67)],'#62616a',2)
    p.oval((56,49,67,66),'#938880',CUT)
    p.line([(61,58),(72,50),(75,52)], '#c9aa86',2)
    p.line([(42,68),(41,73),(43,77),(42,80)],'#62616b',2)


def fissure(p):
    p.shadow(12)
    p.poly([(30,77),(36,69),(40,60),(43,59),(44,66),(49,65),(50,54),
            (54,50),(56,54),(53,65),(61,61),(63,62),(58,69),(54,72),(65,73),
            (68,76),(64,78),(57,77),(49,80),(43,77),(35,80)],'#827071',DARK)
    p.line([(37,76),(44,71),(48,72),(54,66)], '#b18476',2)
    p.line([(43,76),(48,74),(51,76),(56,74)], '#524a54')


def bud(p, live=False):
    p.shadow(31)
    p.poly([(15,78),(28,73),(34,66),(38,56),(39,49),(43,51),(46,59),(45,67),
            (51,68),(55,59),(57,46),(62,43),(65,45),(61,52),(63,63),(67,70),
            (80,73),(84,78),(75,78),(71,76),(75,81),(68,79),(59,76),(51,79),
            (45,78),(34,82),(31,80),(36,75),(27,78),(21,80)],BARK,DARK)
    p.line([(19,78),(32,74),(39,66),(41,59)], FIBER,2)
    p.line([(78,76),(64,72),(59,64)],FIBER,2)
    p.line([(45,73),(50,64),(49,56),(51,47)],'#858968' if live else '#7e676b',3)
    if live:
        p.frond(50,56,-16,-15,'#b7bf8e','#71816b')
        p.frond(50,54,17,-16,'#9eb18b','#697f68')
        p.frond(50,48,4,-15,'#d2ce99','#8d996e')
        p.line([(50,56),(61,44)],'#d6d59e')
    else:
        p.frond(50,58,-5,-18,'#a49a89','#746e6c')
        p.frond(49,60,7,-16,'#918778','#6c6369')
        p.line([(34,68),(49,61),(59,53)],'#955460',2)
        p.line([(38,59),(53,66),(62,61)],'#a46270',2)


def arch(p):
    p.shadow(27)
    for x in [26,60]:
        masonry(p,x,67,11,14);masonry(p,x+1,54,10,12);masonry(p,x+2,43,9,10)
    for a,b in [(-1,0),(1,0)]:
        def pair(points): return [(48+a*x,y) for x,y in points]
        p.poly(pair([(9,48),(12,41),(19,37),(23,42),(21,48),(18,54),(11,54)]),STONE,CUT)
        p.poly(pair([(1,38),(9,34),(17,36),(19,42),(12,45),(4,45)]),'#a6a09a',CUT)
        p.line(pair([(2,38),(9,35),(15,36)]),PALE)
    p.poly([(44,32),(52,32),(55,36),(52,44),(46,45),(41,37)],'#beb3a0',CUT)


def main():
    tiles=[spring,valve,cup,gate,winch,fissure,roots,lambda p:roots(p,True),bud,lambda p:bud(p,True),arch]
    sheet=Image.new('RGBA',(4*96,3*96))
    for i,make in enumerate(tiles):
        p=Piece();make(p);sheet.paste(p.image,((i%4)*96,(i//4)*96))
    sheet.save(DEST/'journey-roots.png',optimize=True)
    # Preserve all twelve native poses in all four directions; other foes ship separately.
    src=Image.open(DEST.parent/'worldtree-plush'/'foe-turns.webp').convert('RGBA')
    assert src.size==(960,2240)
    src.crop((0,24*80,960,28*80)).save(DEST/'journey-uros.webp',lossless=True,method=6)


if __name__=='__main__':main()
