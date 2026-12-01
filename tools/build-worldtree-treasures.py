"""Draw the campaign's six inventory and field sprites on a shared 64-pixel grid."""
from pathlib import Path
from math import hypot
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/worldtree-elias/treasures.png'
INK = '#463541'


class Cell:
    scale=3

    def __init__(self):
        self.image=Image.new('RGBA',(64*self.scale,64*self.scale))
        self.draw=ImageDraw.Draw(self.image)

    def points(self,points):
        return [(round(x*self.scale),round(y*self.scale)) for x,y in points]

    def shape(self,points,fill,outline=INK):
        pts=self.points(points)
        self.draw.polygon(pts,fill)
        if outline:self.draw.line([*pts,pts[0]],outline,self.scale,joint='curve')

    def seam(self,points,ink,width=1):
        self.draw.line(self.points(points),ink,max(1,round(width*self.scale)),joint='curve')

    def bead(self,x,y,r,fill):
        u=self.scale
        self.draw.ellipse((round((x-r)*u),round((y-r)*u),round((x+r)*u),round((y+r)*u)),fill)

    def sized(self,size):
        cell=Image.blend(self.image.resize((size,size),Image.Resampling.BOX),
                         self.image.resize((size,size),Image.Resampling.LANCZOS),.24)
        cell.putalpha(cell.getchannel('A').point(lambda v:0 if v<=3 else v))
        return cell


def staff(c):
    # Makasha's closed eye is seen edge-on. The stick is held below the third thorn.
    c.shape([(32.1,13),(35.8,12),(35.7,39),(35.4,52.7),(37.2,56.4),(36,59.8),
             (32.2,60),(30.7,57.5),(32,52.8)],'#463843')
    c.seam([(33.1,16.4),(33.8,31.4),(33.2,45.7),(33.1,54.7)],'#725e6a',1.35)
    c.seam([(35.1,17),(35,50.5)],'#342d36',.8)
    for y in [21,33,45]:
        c.shape([(29.2,y-4),(31.2,y-2.5),(33.4,y-.1),(35.4,y+1),(37.5,y+.4),
                 (39,y-1.8),(38.5,y+1.8),(37,y+3.6),(35,y+4.3),(32.5,y+3),
                 (30.1,y+1.3)],'#8e858e','#4c404b')
        c.seam([(30.4,y-2),(32.3,y+.2),(34.9,y+2.1),(36.6,y+2)],'#d3c4c7',1.1)
        c.shape([(34.8,y+3.8),(33.6,y+6.9),(32.5,y+4.8),(31.8,y+2.2)],'#9a9098','#594c56')
    c.shape([(30.2,14.8),(33.1,9.8),(37.4,8.8),(39,13.4),(37.4,17.6),(35.9,20.5),
             (32.3,20.1),(30.3,17.2)],'#77707b')
    c.seam([(31.2,16),(33.7,17.4),(36.4,16.3)],'#bdacb4')
    c.shape([(11.7,9.7),(15.2,6.5),(21.8,4.9),(29,5.1),(35.5,6.5),(40.3,7.8),(43.1,10.7),
             (42.6,13.8),(39,16.2),(33.2,17.4),(20.2,17.7),(15.5,17.1),(12,14.7)],'#50424d')
    c.shape([(12.9,9.6),(16.2,7.3),(19.9,6.4),(21.4,9.2),(20.3,12.4),(21.2,16.3),
             (16.6,16.4),(13,14.5)],'#684951',None)
    c.seam([(19.4,6.2),(21,8.5),(21.1,10.2),(20.1,12.1),(20.3,14),(21.5,16.8)],'#df8b98',1.35)
    c.shape([(22,6.4),(27.7,6),(34.2,7.5),(39.5,8.8),(40.5,10.5),(36.7,11.8),(24,11.5)],
            '#75636e',None)
    c.seam([(22.6,15.7),(32.3,16.1),(38.9,14.3),(41.7,12.4)],'#38313d',1.35)
    c.seam([(13.8,13.8),(16.5,15.3),(19.3,15.5)],'#aa707c',.8)
    c.shape([(30.6,56.9),(33.6,56.2),(36.4,55.1),(37.6,56.8),(36,59),(32.3,60)],'#897b85')
    c.seam([(31.6,57.5),(34.2,56.7),(36.9,56.1)],'#d7c9ca',1)


def bow(c):
    # Flat rubber-band pistol from S2 Ch. 8. The band runs outside the top plank.
    c.shape([(4.3,21.1),(7.2,19.4),(43.8,12.1),(48,13.1),(50,14.5),(53.6,12.5),
             (55.4,13.5),(54.1,17.7),(51.4,20.5),(51.7,23.5),(59.5,42.3),(59.3,47.2),
             (47.1,51.9),(44.4,50.5),(38,35.2),(31.1,36.5),(24,38.3),(20.5,37.6),
             (17.1,34.3),(15.4,30.4),(8.3,32.2),(4.9,29.7)],'#75585b')
    c.shape([(5.9,21.6),(43.9,14),(47.4,14.6),(49.5,16.5),(47,19.4),(9.9,27.7),
             (7.1,28.9)],'#b8a593','#685355')
    c.shape([(7.3,22.8),(43.6,15.1),(46,15.5),(44,16.9),(8.7,25.3)],'#cbb9a3',None)
    c.seam([(6,27.9),(5.4,22),(7.4,20.4),(43.3,13.4),(47.4,14),(49.7,15.2),(53.7,13.3)],'#f4c864',1.45)
    c.seam([(8.4,27.5),(45.4,19.1)],'#624c50',1.25)
    c.shape([(12,27.9),(43.6,20.2),(48.5,19.2),(51,21.4),(49,25),
             (57.6,42.4),(46.6,46.6),(39.9,33.4),(37.2,31.6),(31.3,31.4),
             (28.2,29.6),(25.2,29.6),(24.7,32.5),(22.8,32.7),(20,29.4)],'#b9aa9b','#6b5354')
    c.seam([(48.2,26.1),(54.9,41.4),(47,44.6)],'#d6c6b1',1.35)
    c.seam([(46.4,47.7),(48,49.4),(58.4,45.6)],'#ad8f83',1.3)
    # The guard is open all the way through, even at HUD size.
    c.shape([(19.4,30.4),(21.6,30),(24,33.8),(26.7,34.2),(29.4,30.8),(34.3,30.2),
             (36.8,31.7),(35.7,33.1),(25.1,35.7),(22.7,35.4),(20.9,33.4)],(0,0,0,0),None)
    c.seam([(48.1,17),(50,15.8),(53,14.8)],'#796064',.85)


def sword(c):
    # The single-edged ember blade and its hooked crossguard share one piece of metal.
    c.shape([(9,53),(13,47),(17,42),(14,37),(9,36),(12,33),(19,33),(24,31),(37,16),(53,4),(55,4),(54,10),(42,27),(30,39),(29,45),(27,49),(25,47),(23,42),(20,44),(15,52),(13,56),(10,57),(8,55)], '#a54e39')
    c.shape([(21,35),(38,17),(53,6),(49,14),(36,29),(27,38)], '#e08042', None)
    c.shape([(27,36),(40,21),(52,7),(48,16),(39,28),(29,39)], '#bb563a', None)
    c.seam([(24,34),(37,19),(50,8)], '#ffbe64', 2)
    c.seam([(29,35),(39,24),(45,17)], '#953d35')
    c.shape([(10,36),(15,34),(20,35),(24,36),(28,37),(29,42),(27,47),(25,42),(22,40),(17,38)], '#db7843')
    c.seam([(12,35),(16,35),(21,37)], '#ffc36e')
    c.shape([(17,40),(21,42),(14,51),(10,53),(10,50)], '#aa5038')
    for x,y in ((16,43),(13,47),(10,51)):
        c.seam([(x,y),(x+3,y+2)], '#ef9a54', 2)
    c.shape([(8,52),(12,54),(12,57),(9,59),(6,57)], '#e38a44')
    c.shape([(22.8,34.4),(31.3,25.5),(39.7,17.6),(48.2,10.9),(44.1,15.9),(34.7,26.8),(27.4,33.9)],
            '#ee994b',None)
    c.seam([(24.1,34.4),(32.2,25.5),(42.7,15),(52.7,6.8)],'#ffcb70',.87)
    c.seam([(14.5,35.1),(17.6,35.6),(21.5,37.5),(23.5,39.5)],'#f69b51',1.1)
    c.seam([(24.3,37.4),(27.1,39.3),(27.5,43.8)],'#b74735',1.1)
    c.shape([(8,55.1),(9.6,53.6),(11.2,55.2),(10.1,57.6),(8.6,57.5)],'#f5a450',None)


def rope(c):
    # Two turns of cord sit one above the other. The free tail is a separate
    # bend to the left of the coil, so the hole, the lower turn and the fray
    # remain distinct even in the 32 px HUD.
    def cord(guide,width,spacing,shades):
        points=[(2.9+x*.251,9+y*.251) for x,y in guide]
        lengths=[0]
        for a,b in zip(points,points[1:]):lengths.append(lengths[-1]+hypot(b[0]-a[0],b[1]-a[1]))
        def position(d):
            d=max(0,min(d,lengths[-1]))
            i=next((i for i in range(1,len(points)) if lengths[i]>=d),len(points)-1)
            f=(d-lengths[i-1])/(lengths[i]-lengths[i-1])
            return tuple(points[i-1][j]*(1-f)+points[i][j]*f for j in (0,1))
        shadow,base,lit,crest=shades
        c.seam(points,shadow,width*1.02)
        c.seam(points,base,width*.86)
        count=max(2,round(lengths[-1]/spacing))
        for i in range(count+1):
            d=lengths[-1]*i/count
            x,y=position(d);before=position(d-2.2);after=position(d+2.2)
            dx,dy=after[0]-before[0],after[1]-before[1];norm=hypot(dx,dy)
            tx,ty=dx/norm,dy/norm;nx,ny=-ty,tx
            if ny>0:nx,ny=-nx,-ny
            r=width*.51
            def axis(a,b):
                a-=b*2.35
                return (x+tx*a+nx*b*r,y+ty*a+ny*b*r)
            def form(pairs):return [axis(a,b) for a,b in pairs]
            body=[(-3.4,-.74),(-2.4,-.98),(-.25,-1.07),(1.4,-.94),(3.3,-.55),
                  (3.9,-.14),(3.65,.37),(2.8,.74),(1.15,1.05),(-.8,1.13),(-2.6,1.0),
                  (-3.45,.66),(-3.65,.25),(-3.35,-.15)]
            c.shape(form(body),base,None)
            c.seam(form([(-2.35,.96),(-3,.71),(-3.12,.32),(-2.6,-.14),(-1.85,-.52),(-1.6,-.81)]),shadow,.85)
            c.shape(form([(-3,.48),(-2.5,.89),(-.5,1.0),(1.25,.93),(2.6,.67),(2.9,.37),
                          (2.3,.16),(1.8,.32),(.3,.1),(-.8,.35),(-2.05,.18)]),lit,None)
            c.seam(form([(-2.4,.67),(-1.4,.87),(-.1,.9)]),crest,.8)
            c.seam(form([(2.8,.0),(1.95,-.34),(1,-.65),(-.2,-.83)]),shadow,.7)

    cord([(52,74),(62,89),(81,100),(103,105),(126,107),(153,105),(180,99),
          (199,91),(211,79),(215,65),(211,55)],8.0,6.25,('#722b31','#963b37','#ad4740','#c35b4c'))
    cord([(42,65),(62,52),(83,43),(105,38),(127,35),(151,37),(174,44),(191,54),(202,64)],6.7,5.65,
         ('#782a2e','#9e3433','#b14339','#ce6050'))
    cord([(46,54),(35,61),(23,71),(20,84),(24,98),(34,110),(48,121),
          (63,131),(74,138)],7.45,5.95,('#7d3233','#b7473d','#d56a54','#e58b73'))
    cord([(51,58),(48,44),(55,32),(71,23),(93,17),(116,14),(138,14),(159,18),
          (177,24),(194,36),(206,48),(211,59)],8.25,6.45,('#7c2e32','#aa3c37','#cc584b','#e57e65'))
    cord([(211,53),(210,64),(199,73),(181,79),(158,83),(136,85),(113,85),
          (91,83),(73,79),(58,71),(49,61),(47,52)],8.05,6.5,('#792d32','#b1443c','#cf6250','#e7856c'))
    # The last fibres spread across the cut end; they don't close into a third loop.
    c.shape([(18.7,44.2),(20.3,41.8),(22.1,42.4),(25.5,44.2),(24.4,46.3),
             (23.1,46.5),(22.7,47.4),(20.5,46.4)],'#bb4e42','#893637')
    c.seam([(20.5,43.2),(22.3,44.4),(23.5,45.1)],'#df745b',.9)


def shroud(c):
    # The illustrated page shows a broad spotted pelt, an oval opening and two lapels.
    c.shape([(21,21),(31,15),(44,23),(45,36),(52,53),(43,56),(36,55),(31,58),(23,55),(13,56),(18,40)], '#b6a4a2')
    c.shape([(21,29),(29,28),(28,53),(23,53),(15,55)], '#e2d3c4', None)
    c.shape([(35,28),(43,30),(50,52),(42,54),(36,52)], '#e7d9c9', None)
    c.shape([(29,28),(35,28),(36,55),(31,57),(28,55)], '#775e61')
    c.seam([(32,32),(32,53)], '#b79788', 2)
    outline=[(4,36),(6,26),(11,19),(15,14),(21,10),(27,8),(32,9),(38,7),(45,10),(49,14),(54,18),(57,24),(59,30),(58,33),(61,38),(58,41),(57,47),(53,44),(52,49),(48,47),(45,42),(42,38),(38,36),(35,30),(29,31),(25,36),(20,37),(16,43),(14,49),(11,45),(9,48),(8,42),(4,45),(5,39)]
    c.shape(outline,'#c4b7ab')
    c.shape([(7,31),(12,21),(20,14),(28,11),(32,12),(38,10),(46,13),(52,20),(56,28),(55,33),(58,37),(55,40),(52,36),(52,43),(47,40),(43,32),(36,27),(29,27),(21,34),(16,38),(13,43),(12,38),(9,41),(10,34)], '#e6dbc9',None)
    c.shape([(20,27),(22,22),(27,18),(32,16),(37,17),(42,20),(45,25),(44,29),(40,33),(37,35),(34,32),(29,32),(26,35),(22,33)], '#f4e9d7')
    c.shape([(25,26),(28,23),(32,21),(37,22),(41,25),(39,28),(36,29),(34,33),(31,33),(29,29),(26,29)], '#71585b')
    c.seam([(31,23),(32,30)], '#9a7b74',2)
    for points in [[(9,26),(11,21),(14,20),(13,24),(11,27)],[(17,17),(20,13),(25,12),(22,15)],[(27,12),(31,10),(34,11),(31,13)],[(37,10),(41,10),(44,13),(41,13)],[(47,15),(50,16),(52,20),(49,19)],[(52,22),(54,23),(56,28),(53,26)],[(6,33),(7,29),(8,28),(8,32)],[(56,31),(58,33),(58,36),(56,34)]]:
        c.shape(points,'#755e60',None)
    for pts in [[(19,33),(21,36),(27,34),(28,31)],[(36,31),(38,34),(44,36),(46,38)]]:
        c.seam(pts,'#846d69',2)
    c.seam([(18,31),(21,33),(25,32)],'#fff2de',2)
    c.seam([(40,30),(43,31),(44,33)],'#fff2de',2)
    # The page shows a tie where the lapels meet and two folds falling below it.
    c.shape([(27.9,33.8),(32.1,34.7),(36.2,33.2),(37.2,36.2),(33.4,38),(29.4,37.5)],'#967f74','#725e5d')
    c.seam([(29.6,35.1),(32.4,36.4),(35.7,34.9)],'#d1b8a2',1.15)
    c.shape([(30.2,37.1),(32,38.1),(30.7,44.3),(27.2,50.7),(26.1,48.5),(28.2,43.8)],'#b59d8e','#8d756d')
    c.seam([(34.4,38.5),(34,43.1),(36.3,50.9)],'#baa699',1.25)
    c.seam([(17.1,49.7),(19.6,41.4),(21.8,38.1)],'#c0b2a5',1.1)
    c.seam([(44.2,42.5),(46.9,50.8),(47.4,53)],'#c4b5a4',1)
    for pts in [[(12,26),(13.4,23.6),(14.3,23.3)],[(27.5,11.5),(30.2,10.8),(31.7,11.2)],
                [(47.6,16.9),(49.5,18.1),(50.2,19.4)],[(54.2,25.3),(54.9,27.5)]]:
        c.seam(pts,'#544c50',1.3)
    c.seam([(23.3,23.7),(26.7,21.2),(31.5,19.5),(35.8,19.8)],'#fff3df',1.25)


def crown(c):
    # Erpin's front plate rises to a single peak and curves over the forehead.
    c.shape([(3,28.9),(10.3,27.7),(21,23.4),(28.7,18.9),(32.4,15.5),(34.4,15.9),
             (40,20.1),(49,24.7),(60.8,28),(58.7,32.6),(55,39.4),(50.5,36.6),
             (42.6,33.6),(33.5,31.2),(25.8,31.6),(17.4,34.5),(10.4,38.2),(7.8,38.4)],'#b97751')
    c.shape([(4.9,29.2),(11,28.4),(22,23.9),(29.4,19.4),(32.6,17.3),(39.1,21.8),(47.1,25.6),
             (58.7,29.1),(54.4,36.2),(48.3,33.5),(40.5,30.8),(32.5,29.1),(25.3,29.8),
             (15.3,32.1),(9.2,35.2)],'#efbe81',None)
    c.shape([(30.8,19),(32.8,17.4),(38.9,21.9),(47.7,25.9),(57.2,28.8),(53,29.6),
             (46.7,27.7),(38.5,24.8)],'#e7ae70',None)
    c.seam([(5.8,29.6),(11.7,28.7),(22.5,24.2),(29.7,19.7)],'#ffe1a8',1.45)
    c.seam([(9.4,35.9),(16.6,33),(25.5,30.5),(32.7,29.9),(41.5,31.5)],'#cb9766',1)
    # Three small cut stones in a fan. The central setting follows the forehead peak.
    c.shape([(28.3,23.5),(32.7,18.3),(36.1,23.5),(32.9,28.3)],'#aa8281','#816567')
    c.shape([(29.4,23.3),(32.7,19.6),(34.8,23),(32.6,26.6)],'#cfdee0',None)
    c.shape([(32.7,19.6),(34.8,23),(32.7,24.2)],'#f7e9e0',None)
    c.seam([(29.6,23.5),(32.5,24.5),(32.7,26.3)],'#acc0ca',.85)
    c.shape([(23.7,25.5),(25.9,22.3),(29.4,26.8),(26.1,26.6)],'#d9b5be','#987775')
    c.shape([(35.7,26.8),(37.4,23),(39.9,22.7),(39.1,26.1)],'#cbd2d7','#947475')
    c.seam([(25.5,24.8),(26,23.9),(27.6,25.6)],'#fce6dc',.8)
    c.seam([(37.7,24.5),(38.9,23.6)],'#fff1d9',1.05)
    c.seam([(52.4,29.4),(49.8,32.9)],'#f2ce95',1.2)


def loom_pelt(dest):
    # The sisters stretch the same spotted pelt that Veroo gives Butter.
    # Two jagged tears meet the first two needle eyes; the third seam binds the lapel.
    laid=Image.new('RGBA',(242,162))
    pen=ImageDraw.Draw(laid)
    edge='#9d8c82'
    def panel(points,tone,outline=None):
        pen.polygon(points,fill=tone,outline=outline)
    def stitch(points,tone,width=1):
        pen.line(points,fill=tone,width=width,joint='curve')
    # Flattening the collar spreads out the shoulders and unfastens both long ties.
    silhouette=[(5,103),(11,77),(16,61),(25,47),(40,35),(63,23),(86,16),(104,12),
        (122,14),(140,10),(156,12),(175,18),(193,28),(208,41),(218,57),(224,72),(231,96),
        (235,111),(228,106),(225,120),(219,114),(215,129),(209,122),(202,135),(196,126),
        (190,135),(184,129),(184,144),(175,140),(163,149),(157,145),(146,152),(139,149),
        (128,155),(119,152),(114,148),(100,152),(93,148),(80,151),(75,146),(62,148),
        (59,139),(52,142),(49,129),(42,134),(35,125),(28,133),(27,119),(19,126),(18,113),
        (11,120),(12,107)]
    panel(silhouette,'#d2c3ac',edge)
    left=[(8,99),(17,65),(30,47),(53,32),(80,21),(103,16),(116,19),(111,29),(95,41),
        (87,53),(80,72),(73,86),(68,101),(59,108),(51,119),(47,115),(39,124),(34,118),
        (29,127),(26,115),(20,120),(21,106),(14,114),(16,101)]
    right=[(133,19),(154,16),(172,23),(194,35),(209,53),(216,71),(223,92),(229,104),
        (224,101),(221,114),(214,108),(210,123),(203,117),(196,128),(190,121),(183,130),
        (177,123),(172,111),(164,102),(155,90),(148,77),(142,61),(133,49),(125,34)]
    panel(left,'#e8dcc4');panel(right,'#e6d9c2')
    for pts in [[(40,108),(48,96),(52,90),(56,88)],[(62,95),(69,83),(73,71)],[(184,108),(178,94),(173,88)],
                [(145,136),(153,116),(155,102)],[(91,139),(94,118),(98,103)]]:
        stitch(pts,'#b3a28e',2)
    # The open neckline shows the loom's warp. It has no dark filled backing on the worktable.
    collar=[(92,59),(94,48),(101,39),(111,34),(124,31),(138,33),(148,39),(154,46),(157,57),
            (154,65),(147,69),(139,72),(134,76),(128,69),(123,70),(117,72),(110,78),(102,74),(96,68)]
    panel(collar,'#f0e4cd',edge)
    opening=[(101,57),(104,49),(113,43),(124,40),(135,41),(144,45),(149,51),(149,57),(145,62),
             (135,65),(130,69),(125,65),(115,66),(110,69),(105,65)]
    panel(opening,(0,0,0,0))
    stitch(opening+[opening[0]],'#a89685',2)
    # Short, irregular pelt markings follow the curved shoulder, with smaller spots at the hems.
    spots=[(20,74,3,6),(25,58,4,7),(36,45,7,4),(52,34,9,4),(71,26,8,4),(89,20,8,3),(108,18,5,3),
           (145,16,7,3),(160,19,7,3),(177,27,9,4),(193,36,8,5),(205,49,5,6),(215,66,4,7),
           (218,84,3,5),(36,102,4,3),(60,80,5,3),(179,87,4,3),(203,109,4,3),(88,127,4,2),(156,132,4,2)]
    for i,(x,y,w,h) in enumerate(spots):
        panel([(x-w,y+1),(x-w//2,y-h),(x+1,y-h+1),(x+w,y-1),(x+w-2,y+1),(x+1,y+h),(x-2,y+h-1)],'#95837b' if i%3 else '#a18d80')
        stitch([(x-w//2,y-h),(x+1,y-h+1)],'#b09b89')
    for i in range(92):
        x=15+(i*67)%210;y=25+(i*47)%116
        if laid.getpixel((x,y))[3] and laid.getpixel((min(241,x+5),y))[3] and (x<94 or x>155 or y>85):
            stitch([(x,y+1),(x+2,y),(x+5,y)],'#e9d9bc' if i%3 else '#bcaa96')
    stitch([(108,75),(115,80),(122,79)],'#b49983',2)
    stitch([(140,73),(134,79),(128,80)],'#aa917c',2)
    for pts in [[(121,80),(118,94),(114,101),(109,111)],[(128,80),(133,94),(138,99),(141,109)]]:
        stitch(pts,'#b09984',3);stitch([(x-1,y) for x,y in pts],'#d6bda1')
    boundary=lambda x,y: x + (0,1,-1,-2,1,2,0,-1,1)[(y//5)%9] + (y//22)%2
    plates=Image.new('RGBA',(242*3,162))
    for i in range(3):
        part=laid.copy()
        pixels=part.load()
        for y in range(162):
            a=boundary(60,y);b=boundary(124,y+13)
            for x in range(242):
                band=0 if x<a else 1 if x<b else 2
                r,g,v,alpha=pixels[x,y]
                if i!=band or not alpha:pixels[x,y]=(0,0,0,0)
                elif min(abs(x-a),abs(x-b))<2:
                    pixels[x,y]=((169,148,134) if (x+y)%3 else (215,192,161))+(alpha,)
        plates.paste(part,(i*242,0))
    plates.save(dest/'journey-loomwork.webp',lossless=True,method=6)


def build():
    loom_pelt(OUT.parent)
    field=Image.new('RGBA',(64*6,64))
    study=Image.new('RGBA',(128*6,128))
    for i,paint in enumerate((staff,bow,sword,rope,shroud,crown)):
        cell=Cell();paint(cell)
        field.paste(cell.sized(64),(i*64,0))
        study.paste(cell.sized(128),(i*128,0))
    # Keep the small repeated edge blends without storing a full RGBA atlas of
    # thousands of nearly identical browns. The larger plate is loaded on inspection.
    field.quantize(192,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(OUT,optimize=True)
    plate=study.quantize(192,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)
    plate.convert('RGBA').save(OUT.with_name('treasure-studies.webp'),lossless=True,method=6)


if __name__=='__main__':build()
