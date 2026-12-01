"""Walk-in street fronts and the bakery counter. The bottom of the door lies on the map exit."""
from PIL import Image

PALE='#e2dfc9'
DEEP='#3d5652'


def lined_arch(p,x,y,w,h,wall,edge,opening):
    a=w//2
    p.poly([(x-a-4,y),(x-a-4,y-h+13),(x-a,y-h+6),(x-6,y-h),(x,y-h-5),
            (x+7,y-h),(x+a,y-h+6),(x+a+4,y-h+14),(x+a+4,y)],wall,edge)
    p.poly([(x-a,y),(x-a,y-h+14),(x-a+4,y-h+7),(x,y-h+1),(x+a-4,y-h+7),(x+a,y-h+13),(x+a,y)],opening,edge)
    p.line([(x-a-2,y-6),(x-a-2,y-h+14),(x-a+2,y-h+7),(x-1,y-h)],'#f1e5c4',2)
    for d in (-1,1):
        left=x+d*a-3;p.box((left,y-17,left+5,y-14),'#c0bca9',edge)


def step(p,x,y,w):
    for i in range(3):
        a=w+i*3;yy=y+i*3
        p.poly([(x-a,yy+2),(x-a+3,yy),(x+a-3,yy),(x+a,yy+2),(x+a-1,yy+4),(x-a+1,yy+4)],'#aaa595','#827d75')
        p.line([(x-a+3,yy+1),(x+a-2,yy+1)],'#e2d9ba')


def slate(p,pts,fill,ink):
    p.poly(pts,fill,ink)
    # The marks follow the roof plane and are clipped by its real silhouette.
    mask=Image.new('1',p.image.size)
    from PIL import ImageDraw
    ImageDraw.Draw(mask).polygon(pts,1)
    layer=Image.new('RGBA',p.image.size)
    d=ImageDraw.Draw(layer)
    x0=min(x for x,y in pts);x1=max(x for x,y in pts);y0=min(y for x,y in pts);y1=max(y for x,y in pts)
    row=0
    for y in range(y0+4,y1,7):
        for x in range(x0-10+(row%2)*6,x1,13):
            d.line([(x,y),(x+2,y+2),(x+9,y+2),(x+12,y)],fill='#557f6a')
            if (x+row)%3:d.line([(x+2,y+1),(x+7,y+1)],fill='#89aa86')
        row+=1
    # Compositing alpha twice would turn unused pixels opaque inside the mask.
    clipped=Image.new('RGBA',p.image.size);clipped.paste(layer,(0,0),mask);p.image.alpha_composite(clipped)


def colonnade(p,x,y,w):
    p.box((x,y-25,x+w,y),'#c8bfa4','#858780')
    for l in range(x+3,x+w-4,13):
        p.poly([(l,y-4),(l,y-15),(l+2,y-19),(l+5,y-21),(l+8,y-18),(l+9,y-15),(l+9,y-4)],'#929b91','#9a9a88')
        p.line([(l+1,y-11),(l+1,y-15),(l+4,y-19)],'#e2d7b6')
    p.box((x-1,y-26,x+w+1,y-23),'#dac9a2','#9f9882')
    p.box((x-1,y-4,x+w+1,y),'#c2b79a','#968f7e')
    p.line([(x+1,y-3),(x+w-1,y-3)],'#e4d4ae')


def gate_tower(p,x,base,high,slant):
    y=base-high
    p.poly([(x-9,base),(x-10,y+1),(x+9,y),(x+9,base)],'#d5c8ab','#8c8979')
    p.poly([(x+4,y+2),(x+9,y),(x+8,base-1),(x+4,base-1)],'#aca58f')
    for offset in (4,17,28):
        if offset>=high-2:continue
        p.line([(x-8,y+offset),(x+2,y+offset+1),(x+8,y+offset)],'#bbb399')
    p.poly([(x-14,y+1),(x-10,y-4),(x-5,y-18),(x+slant,y-27),(x+5,y-16),(x+9,y-5),(x+14,y+1),(x+9,y+4),(x-8,y+4)],'#477c69',DEEP)
    p.poly([(x-11,y),(x-5,y-14),(x+slant-1,y-23),(x+1,y-13),(x-2,y-4)],'#72a184')
    p.line([(x-12,y),(x-3,y+2),(x+12,y)],'#cfb684',2)
    p.poly([(x-3,base-8),(x-3,base-18),(x-1,base-21),(x+2,base-20),(x+3,base-17),(x+3,base-8)],'#657c74','#929781')
    p.line([(x-2,base-15),(x-1,base-17)],'#b6c3a2')
    p.oval((x+slant-1,y-30,x+slant+1,y-27),'#d5b477','#947a56')


def palace(p):
    p.oval((9,112,152,133),(60,65,50,53))
    colonnade(p,7,123,41);colonnade(p,116,123,37)
    gate_tower(p,28,115,41,-1);gate_tower(p,133,108,36,1)
    p.poly([(36,110),(38,69),(60,54),(104,56),(127,65),(126,111),(109,116),(69,116)],'#ded0af','#849084')
    p.poly([(102,66),(127,65),(125,110),(105,114)],'#bdbaa0')
    slate(p,[(29,68),(33,66),(51,36),(97,30),(112,37),(129,62),(130,66),(92,74),(46,73)],'#64917b',DEEP)
    p.poly([(94,33),(108,38),(126,63),(100,68),(96,59)],'#527f6d')
    p.line([(30,68),(46,73),(93,74),(129,66)],'#486f60',4)
    p.line([(31,67),(47,70),(93,71),(129,65)],'#d3be8c',2)
    for xx,yy in ((48,103),(113,99)):
        lined_arch(p,xx,yy,9,19,'#dad1b6','#929580','#82a698')
        p.line([(xx,yy-16),(xx,yy-2)],'#ede2bb')
        p.box((xx-6,yy-1,xx+6,yy+1),'#b6ac92')
    # Room for a person to pass through the opening of the porte-cochère.
    p.poly([(56,122),(56,83),(68,68),(80,60),(95,70),(105,83),(104,121)],'#d7c3a2','#938b78')
    p.poly([(55,83),(67,70),(80,60),(95,71),(106,84),(101,87),(82,69),(61,87)],'#e6d7b4','#8d8c7b')
    p.line([(57,82),(68,71),(80,64),(101,82)],'#c79c6c',2)
    lined_arch(p,80,124,23,39,'#e6d5b0','#927d67','#52574f')
    for side in (-1,1):
        xx=80+side*11
        p.poly([(xx,121),(xx,99),(xx-side*2,94),(xx-side*4,92),(xx-side*3,119)],'#947257','#725b50')
        p.line([(xx-side*2,99),(xx-side*2,117)],'#c2986e')
        col=80+side*18
        p.box((col-2,95,col+2,123),'#e9d8b4','#ad9d82')
        p.box((col-4,119,col+4,124),'#c6b597','#998f7c')
        p.box((col-3,93,col+4,97),'#d7c6a3','#a4977a')
    p.poly([(80,73),(84,77),(80,82),(75,78)],'#c9b67f','#957e60')
    p.line([(76,77),(80,74),(81,76)],'#f2d8a1')
    step(p,80,122,17)
    p.line([(78,44),(78,22)],'#977856',2)
    p.poly([(79,22),(85,21),(92,23),(99,21),(95,28),(90,29),(84,27),(79,29)],'#b97876','#8c6966')
    p.line([(80,23),(86,22),(90,24)],'#e5af93')


def chapel(p):
    p.oval((13,115,147,134),(62,65,65,51))
    wall='#b8bfb9';dark='#73808a'
    for x,d,h in ((32,-1,50),(127,1,58)):
        y=120-h
        p.poly([(x-10,120),(x-7,y+7),(x-4,y+1),(x,y-8),(x+3,y+1),(x+7,y+8),(x+11,120)],wall,dark)
        p.line([(x-7,112),(x-4,y+12),(x,y+1)],'#dee0cc',2)
        p.poly([(x-10,120),(x-7,108),(x+5,107),(x+10,118),(x+7,122)],'#99a59f',dark)
        p.oval((x-2,y-9,x+1,y-5),'#d3c49f')
    p.poly([(28,111),(35,83),(49,70),(56,53),(80,28),(105,55),(111,73),(127,83),(132,112),(116,118),(43,118)],wall,dark)
    p.poly([(101,57),(111,74),(126,83),(131,112),(117,114),(107,111)],'#9ea9a7')
    for i in (0,1,2):
        y=84+i*10
        p.line([(33,y+4),(56,y+3)],'#b1b7ae')
        p.line([(106,y+2),(125,y+4)],'#929f9e')
    p.poly([(45,76),(53,65),(65,44),(78,29),(80,23),(84,31),(102,53),(112,74),(108,78),(80,39),(52,79)],'#a0b4ad',dark)
    p.line([(49,75),(62,55),(80,29),(97,51)],'#e9e6cd',3)
    p.poly([(55,77),(67,56),(80,42),(96,60),(106,78),(105,119),(56,120)],'#d0d3c3','#909d98')
    for x in (47,113):
        lined_arch(p,x,107,10,27,'#c7cdbf','#909e9a','#8daea7')
        p.line([(x,84),(x,106)],'#d8d8b7');p.line([(x-3,96),(x+3,96)],'#e0ddc1')
    # The central window is the world tree, framed in pale pink, green and ochre glass.
    p.oval((67,56,94,82),'#b9a18a','#7f8987');p.oval((69,58,92,80),'#90b9ae','#839a8d')
    p.poly([(71,67),(76,60),(83,59),(88,63),(83,66),(78,66),(76,70)],'#bacbb9')
    p.poly([(83,66),(89,63),(91,70),(85,76),(81,75)],'#a5b9b6')
    p.line([(80,78),(80,68),(77,66),(75,62)],'#e6c794',2);p.line([(80,72),(84,68),(86,63)],'#e6c794',2)
    p.line([(72,69),(77,71),(80,75),(87,72)],'#d7d6b8')
    lined_arch(p,80,123,23,30,'#d9d9c6','#83928e','#62736e')
    for d in (-1,1):
        xx=80+d*10;p.poly([(xx,119),(xx,102),(xx-d*4,97),(xx-d*3,117)],'#8d9786','#68776f')
        col=80+d*20;p.poly([(col-4,123),(col-3,97),(col-1,84),(col+2,81),(col+3,110),(col+6,122)],'#b3bcb2','#8b9794')
        p.line([(col-2,118),(col-1,97)],PALE)
    step(p,80,122,17)
    p.line([(80,29),(80,19),(77,14)],'#a08b63',2)
    p.poly([(80,24),(82,17),(89,11),(88,17),(85,21)],'#ccba84','#958b68')


def casement(p,x,y,w,h):
    p.box((x-3,y-h-3,x+w+3,y+3),'#aab18e','#686f5b')
    p.box((x,y-h,x+w,y),'#d1d7af','#7c947e')
    p.poly([(x+1,y-1),(x+1,y-h+1),(x+w*.66,y-h+1),(x+w*.25,y-1)],'#e9e5bb')
    for xx in range(x+6,x+w,8):p.box((xx,y-h,xx+1,y),'#8ba286')
    p.box((x,y-h//2-1,x+w,y-h//2+1),'#97ab89')
    p.line([(x+1,y-h//2),(x+w-1,y-h//2)],'#c4cea5')
    p.box((x-5,y+1,x+w+4,y+4),'#b4a181','#897861')


def loaf(p,x,y,s=1):
    pts=[(-7,1),(-6,-3),(-3,-6),(2,-7),(6,-4),(8,-1),(7,2),(3,4),(-3,4)]
    p.poly([(x+u*s,y+v*s) for u,v in pts],'#c8975e','#927654')
    for dx in (-3,1,4):
        p.line([(x+dx*s,y-3*s),(x+(dx+1)*s,y-1*s)],'#f0cca0',max(1,round(1.4*s)))


def bakery(p):
    p.oval((16,116,145,133),(67,66,52,51))
    p.poly([(30,109),(31,63),(69,42),(110,44),(131,58),(130,111),(112,120),(38,123)],'#e0ccb0','#887965')
    p.poly([(111,63),(131,57),(130,111),(113,118)],'#b7ab8f')
    slate(p,[(24,66),(28,61),(54,36),(103,29),(120,37),(136,53),(135,58),(109,69),(48,74)],'#6c9578','#4d6a5a')
    p.poly([(102,32),(118,38),(133,54),(110,64),(106,53)],'#597e68')
    p.line([(25,66),(48,73),(110,68),(136,56)],'#6c6653',4)
    p.line([(26,66),(48,70),(109,66),(136,55)],'#d1af83',2)
    for xx,yy in [(35,73),(63,73),(104,70),(125,65)]:
        p.box((xx,yy,xx+3,113),'#9f8267','#88745e')
    casement(p,37,99,21,22);casement(p,106,96,15,21)
    p.poly([(40,101),(61,100),(60,106),(40,107)],'#ad8270','#8c6c5c')
    for xx in (42,48,55):
        p.poly([(xx,102),(xx-2,98),(xx,96),(xx+3,98),(xx+5,96),(xx+6,100)],'#83a27b')
        p.oval((xx,96,xx+3,99),'#d5aba0')
    lined_arch(p,80,123,22,35,'#c5b18f','#927a5e','#575a4a')
    for side in (-1,1):
        xx=80+side*10;p.poly([(xx,121),(xx,101),(xx-side*4,97),(xx-side*5,120)],'#839477','#627560')
    p.poly([(63,91),(67,80),(91,78),(98,87),(95,90),(66,94)],'#b9b98e','#8c8064')
    for j in range(4):
        x=66+j*8;p.poly([(x,90),(x+3,81),(x+6,80),(x+4,90)],'#ebd2a4')
    p.line([(101,71),(101,78),(112,77)],'#746b56',2)
    p.line([(107,76),(107,80)],'#786c56')
    p.oval((101,79,113,91),'#e8c89c','#87775a');loaf(p,107,87,.54)
    step(p,80,123,15)


def bakery_furniture(p,key):
    # Each prop fits the collision tile or the adjacent pieces of a continuous counter.
    dark='#735b50'
    if key in ('bread','pastry','till'):
        p.oval((9,51,56,61),(79,61,46,52))
        p.poly([(10,38),(20,33),(54,35),(56,42),(55,54),(41,59),(11,55)],'#ad825f',dark)
        p.poly([(11,39),(19,35),(51,36),(55,41),(41,46),(12,42)],'#d4ae80','#967354')
        p.poly([(12,43),(41,47),(41,56),(13,53)],'#bd956b')
        p.line([(15,46),(37,49)],'#d3ab7b');p.line([(43,47),(53,43)],'#997856')
        if key=='bread':
            p.oval((16,35,47,43),'#cba375','#9f805b')
            for x,y in ((25,38),(34,36),(39,38)):loaf(p,x,y,.64)
        elif key=='pastry':
            p.oval((20,35,46,42),'#e1d6b9','#978d78')
            p.poly([(24,36),(24,29),(30,26),(39,27),(42,31),(42,36),(37,39),(29,39)],'#dda095','#95746a')
            p.oval((24,25,42,32),'#eee0bf','#b6a080')
            for x,y in ((28,26),(34,24),(37,28)):p.oval((x,y-2,x+3,y+1),'#ba6e67','#995e59')
        else:
            p.oval((24,36,39,40),'#c1baa1','#908971')
            p.oval((29,35,33,37),'#d8b271','#9f8054')
        return
    if key=='oven':
        p.oval((8,53,57,61),(61,59,48,50))
        p.poly([(10,54),(10,37),(14,27),(20,23),(23,17),(42,18),(44,22),(51,26),(55,35),(55,54),(49,58),(16,58)],'#b99877','#826d5e')
        p.poly([(18,53),(18,40),(22,33),(28,29),(37,29),(44,34),(48,40),(48,53)],'#796b5a','#a98a6b')
        p.poly([(22,52),(22,41),(26,36),(32,33),(38,35),(43,41),(43,52)],'#6b584e')
        p.line([(13,37),(17,29),(23,26),(31,25)],'#dab78a',2)
        p.box((13,51,53,55),'#cab08b','#917a65')
        p.poly([(27,50),(29,46),(30,42),(33,47),(36,42),(37,46),(39,48),(38,50)],'#d99e71')
        return
    if key=='chair':
        p.oval((18,53,50,60),(63,60,48,49))
        p.poly([(21,48),(21,28),(23,26),(39,27),(43,29),(43,44),(48,46),(47,52),(44,53),(44,57),(41,58),(40,53),(28,53),(26,58),(24,57),(25,51)],'#a68964',dark)
        p.line([(24,31),(39,32)],'#d5b48a',2)
        p.poly([(23,45),(29,41),(41,42),(47,46),(40,50),(27,50)],'#bbc19a','#8d9272')
        return
    if key=='flour':
        p.oval((14,53,52,59),(63,58,47,46))
        for x,y,h in [(25,54,18),(40,56,23)]:
            p.poly([(x-8,y),(x-9,y-7),(x-6,y-h+6),(x-4,y-h+1),(x-5,y-h-2),(x+4,y-h-3),(x+3,y-h),(x+7,y-h+5),(x+9,y-5),(x+7,y)],'#d6c4a1','#9b896f')
            p.line([(x-3,y-h+1),(x+3,y-h)],'#ab8869',2)
            p.line([(x-5,y-4),(x-6,y-7),(x-3,y-13)],'#efe0bd')
        return
    if key=='rack':
        p.oval((8,55,56,61),(75,61,45,38))
        p.box((11,19,52,53),'#a28266',dark);p.box((14,23,49,48),'#887263')
        for y in (33,45):
            for i in (0,1,2):loaf(p,20+i*10,y-2,.49)
            p.box((10,y,53,y+3),'#c6a378','#8e745b')
        p.box((10,16,53,20),'#b39370',dark);p.line([(12,17),(50,17)],'#dac29b')
        for x in (12,49):p.box((x,51,x+2,57),dark)


def village_sheet(Pixel,dest):
    # 3 wide street fronts, 7 counter pieces, and the resident's twelve approved poses.
    atlas=Image.new('RGBA',(480,400))
    for i,fn in enumerate((palace,chapel,bakery)):
        p=Pixel(160,144);fn(p);atlas.paste(p.image,(i*160,0))
    for i,name in enumerate(('bread','pastry','till','oven','chair','flour','rack')):
        p=Pixel(64,64);bakery_furniture(p,name);atlas.paste(p.image,(i*64,144))
    old=Image.open(dest.parent/'worldtree-plush'/'cast-turns.webp').convert('RGBA')
    for pose,row in enumerate((3,19,27)):
        for face in range(4):
            tile=old.crop((face*64,row*64,(face+1)*64,(row+1)*64))
            atlas.paste(tile,(face*64,208+pose*64))
    atlas.save(dest/'journey-village.webp',lossless=True,method=6)
