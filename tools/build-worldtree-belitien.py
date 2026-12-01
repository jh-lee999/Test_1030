"""Belita and her court in Butter's field scale. Portrait references are in CREDITS.md."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

DIR = Path(__file__).resolve().parents[1] / 'assets'
INK='#654a50'
WINE='#824956'
SILK='#a05a62'
HAIR='#f0e1cf'
SHADE='#b7a6aa'
SKIN='#d99d92'


def belita(face,pose):
    tile=Image.new('RGBA',(64,64))
    ImageDraw.Draw(tile).ellipse((13,53,49,59),fill=(57,45,54,54))
    ch=Image.new('RGBA',(64,64));d=ImageDraw.Draw(ch)
    def poly(pts,fill,edge=INK):d.polygon(pts,fill=fill,outline=edge)
    def line(pts,fill,w=1):d.line(pts,fill=fill,width=w,joint='curve')
    def oval(bounds,fill,edge=None):d.ellipse(bounds,fill=fill,outline=edge)
    side=face in ('left','right');back=face=='up';sway=pose==2
    # Long ivory hair and the asymmetric dark horns give her a silhouette separate from Uros.
    poly([(16,22),(22,16),(35,16),(45,20),(49,28),(49,34),(52,44),(54,49),(52,52),
          (47,50),(46,54),(41,51),(38,52),(33,49),(21,51),(16,54),(16,50),(11,52),(14,45),(14,33)],SHADE)
    poly([(19,23),(30,18),(42,21),(46,26),(47,36),(50,46),(52,49),(48,47),(46,51),
          (43,49),(41,43),(39,32),(25,36),(23,48),(19,50),(18,47),(14,50),(17,40)],HAIR,None)
    for x,dx in [(21,-1),(43,1)]:line([(x,32),(x,39),(x+dx*2,46)],'#c3afb0',2)
    for x in (25,35):
        poly([(x,45),(x+6,45),(x+5,53),(x+3,56),(x,56),(x-1,53)],'#805a60')
        line([(x,55),(x+3,55)],'#bb8681')
    poly([(24,35),(29,32),(37,33),(42,37),(42,43),(45,48),(42,50),(37,49),
          (33,52),(29,49),(23,50),(19,48),(23,42)],WINE)
    line([(22,47),(27,46),(32,49),(37,46),(42,48)],'#ca8180',2)
    poly([(24,34),(29,35),(32,39),(37,34),(41,35),(38,40),(33,44),(28,40)],'#5a434e')
    if not back:
        poly([(30,38),(33,37),(36,39),(34,48),(32,50),(30,47)],'#b55c61')
        line([(33,40),(32,45)],'#d98981')
    for x in (19,40):
        poly([(x+3,35),(x+7,37),(x+6,42),(x+4,45),(x,43),(x-1,40)],SILK)
        line([(x,42),(x+5,44)],'#604a53',2)
        oval((x,43,x+4,47),SKIN,INK)
    # Short full cheeks, tiny mouth and two different eyes follow the portrait.
    poly([(13,23),(18,16),(28,13),(38,14),(46,18),(50,24),(50,32),(47,37),
          (41,40),(33,41),(24,41),(16,39),(12,36),(11,31)],HAIR if back else SKIN)
    if not back:
        poly([(12,31),(17,28),(24,28),(27,33),(26,38),(21,40),(16,38),(12,35)],'#e7a49a',None)
        oval((14,32,23,38),'#e9968e');oval((37,32,46,38),'#e9968e')
        eyes=[(17,'#cf706c' if face=='right' else '#e8b653')] if side else [(18,'#c46562'),(34,'#e9b754')]
        for x,col in eyes:
            if pose==1:line([(x-1,31),(x+2,33),(x+5,31)],'#704750',2)
            else:
                oval((x,27,x+5,34),col,INK);line([(x-2,28),(x,27),(x+5,27)],'#61414b',2)
                d.point((x+1,29),fill='#ffe2bb');line([(x+2,33),(x+4,32)],'#efb583')
        mx=23 if side else 29
        line([(mx,36),(mx+2,35),(mx+4,36)],'#955f62')
    if back:
        poly([(11,29),(13,20),(19,14),(29,12),(38,12),(46,16),(50,24),(51,31),
              (51,39),(53,47),(48,44),(46,48),(42,43),(39,47),(35,43),(31,47),(26,43),(23,46),(19,42),(14,46),(15,37)],HAIR)
        line([(18,28),(20,22),(25,19),(32,17)],'#fff0db',2)
        for x in (21,30,41):line([(x,26),(x+2,32),(x+1,38)],'#c8b6b4',2)
    else:
        poly([(10,30),(11,24),(15,18),(20,14),(27,12),(35,12),(42,14),(47,18),
              (51,25),(50,29),(48,35),(46,34),(44,38),(43,31),(43,23),(40,21),(37,25),
              (33,26),(34,23),(29,26),(24,28),(25,25),(21,27),(16,29),(14,34),(13,31),(11,33)],HAIR)
        line([(13,25),(17,19),(25,15),(32,14)],'#fff2dd',2)
        line([(19,25),(25,22),(29,20)],'#d3bdba');line([(44,28),(45,34),(44,40)],'#bca7a8')
        if side:
            poly([(32,18),(42,18),(47,22),(50,28),(49,34),(51,42),(50,50),
                  (46,48),(43,51),(43,47),(39,49),(40,42),(37,36),(37,29),(35,25),(31,25)],HAIR,INK)
            line([(39,22),(43,27),(43,33),(46,41)],'#cfbab7',2)
            line([(45,28),(47,32),(46,37)],'#fff0d9')
            oval((12,32,19,37),'#e6a299')
            line([(12,34),(13,36),(16,37)],'#a66e70')
            poly([(19,44),(23,42),(27,43),(28,46),(24,48),(20,47)],SILK)
            oval((17,43,22,47),SKIN,INK)
    hx=34 if side else 37
    poly([(hx-2,17),(hx-2,13),(hx+1,10),(hx+5,8),(hx+8,5),(hx+8,3),(hx+10,7),
          (hx+10,11),(hx+8,14),(hx+4,17),(hx+2,19)],'#68555a','#503e48')
    line([(hx,14),(hx+2,11),(hx+6,10),(hx+8,8)],'#987e7a',2)
    if not side:
        poly([(17,17),(16,13),(12,11),(12,7),(14,8),(17,10),(19,11),(21,15)],'#756064','#55434d')
        line([(14,10),(17,12),(19,14)],'#a58b82')
    for x,y in ([(24,16),(28,15)] if side else [(22,17),(27,15),(31,16)]):
        poly([(x,y-2),(x+2,y),(x,y+3),(x-2,y)],'#916162','#754c55')
    if not back and sway:
        poly([(32,40),(36,39),(40,38),(41,40),(38,44),(34,44)],SILK)
        oval((29,38,34,42),SKIN,INK)
    # Side wings are small, separate scallops. Leave a one-pixel gap to the ivory braid.
    ends=[(15,-1),(46,1)] if not side else [(45,1)]
    for x,sign in ends:
        tip=x+sign*10
        poly([(x,28),(x+sign*4,26),(tip,17),(tip-sign,28),(tip-sign*6,33),
              (tip+sign,30),(tip-sign*2,35),(x+sign,38),(x-sign,35)],'#70515d','#503f50')
        line([(x+sign,32),(x+sign*5,28),(tip-sign,21)],'#ad827b')
    if not back:
        for x,y in ([(25,16),(29,16)] if side else [(22,17),(27,15),(32,16)]):
            poly([(x,y-2),(x+2,y),(x,y+3),(x-2,y)],'#a54e5c','#714751')
            d.point((x,y-1),fill='#e29a89')
        if pose==2:
            line([(23,44),(26,42),(29,41)],'#d69a8d',2)
    if face=='right':ch=ImageOps.mirror(ch)
    tile.alpha_composite(ch,(0,1 if pose==1 else 0))
    return tile


def build_cast():
    sheet=Image.new('RGBA',(256,576))
    approved=Image.open(DIR/'worldtree-plush/cast-turns.webp').convert('RGBA')
    for i,face in enumerate(('down','left','right','up')):
        for pose,old in enumerate((6,22,30)):
            sheet.paste(belita(face,pose),(i*64,pose*64))
            original=approved.crop((i*64,old*64,(i+1)*64,(old+1)*64))
            sheet.paste(original,(i*64,(3+pose)*64))
            work=original.copy();d=ImageDraw.Draw(work)
            # A separate working forearm reaches the cart. The approved three idle poses stay intact.
            if face=='up':
                d.line([(17,43),(16,40),(17,38)],fill='#9d6d80',width=3)
                d.line([(46,42),(46,39),(45,37)],fill='#a77583',width=3)
            else:
                grips=([(23,44,12,42)] if face=='left' else [(40,44,51,42)] if face=='right' else [(22,43,20,48),(41,43,43,48)])
                for x,y,end,z in grips:
                    z+=1 if pose==1 else -1 if pose==2 else 0
                    d.line([(x,y),(int((x+end)/2),y+2),(end,z)],fill='#694d5c',width=6)
                    d.line([(x,y-1),(int((x+end)/2),y+1),(end,z-1)],fill='#a47782',width=3)
                    d.ellipse((end-2,z-2,end+2,z+2),fill='#eac0ad',outline='#805a68')
            sheet.paste(work,(i*64,(6+pose)*64))
    sheet.save(DIR/'worldtree-elias/journey-witches.webp',lossless=True,method=6)


def build_town():
    pieces=[]
    def cell():
        im=Image.new('RGBA',(96,96));pieces.append(im);return ImageDraw.Draw(im)
    roof='#735477';lit='#e4ae73';wall='#a48680';edge='#594755'
    def window(d,x,y,w,h,on=True):
        d.polygon([(x-w//2-2,y),(x-w//2-2,y-h//2),(x-w//2+1,y-h+3),(x-1,y-h-2),(x+3,y-h-2),
                   (x+w//2,y-h+3),(x+w//2+2,y-h//2),(x+w//2+2,y)], fill='#8c6b68',outline=edge)
        d.ellipse((x-w//2,y-h,x+w//2,y-1),fill=lit if on else '#736472',outline='#675059')
        d.line([(x-4,y-h+3),(x,y-3),(x+5,y-h+2)],fill='#82645a',width=2)
        if on:d.line([(x-w//2+2,y-h//2-1),(x-3,y-h+4)],fill='#f9d696',width=2)
        d.line([(x-w//2-2,y),(x+w//2+2,y)],fill='#c1a087',width=2)
    for burnt in (False,True):
        d=cell()
        d.ellipse((10,74,87,84),fill=(49,37,53,87))
        d.polygon([(16,75),(17,49),(23,44),(23,38),(34,36),(56,35),(67,43),(76,47),(78,74),(68,80),(27,82)],fill=wall,outline=edge)
        d.polygon([(18,50),(33,49),(34,79),(26,80),(17,74)],fill='#937478')
        d.polygon([(57,44),(73,50),(76,72),(64,77),(62,57)],fill='#89717a')
        for x,y in [(21,65),(24,58),(62,61),(67,69),(33,70)]:
            d.line([(x,y),(x+4,y-1),(x+7,y)],fill='#b29389')
        d.polygon([(8,48),(15,45),(21,39),(27,31),(31,19),(34,15),(37,16),(41,11),(45,12),(48,8),(48,15),(45,20),(47,27),
                   (53,32),(63,41),(71,44),(78,44),(82,46),(78,50),(66,52),(50,50),(36,53),(21,51),(14,53)],fill=roof,outline=edge)
        d.polygon([(14,48),(22,41),(28,32),(33,19),(37,18),(40,16),(36,28),(37,35),(40,44),(33,46),(25,46)],fill='#987290')
        d.line([(14,48),(25,47),(36,48),(48,45),(64,47),(77,46)],fill='#b48a9a',width=2)
        for y,l,r in [(26,31,46),(34,26,55),(40,21,63)]:
            d.line([(l,y),(l+6,y+1),(r-4,y),(r,y+1)],fill='#634c68',width=2)
            d.line([(l+1,y-1),(l+6,y),(l+11,y-1)],fill='#ac849a')
        if burnt:
            d.polygon([(34,16),(38,15),(38,9),(41,10),(45,5),(46,11),(50,8),(49,16),(44,21),(40,25),(37,22),(34,27)],fill='#685664',outline=edge)
            d.polygon([(18,61),(24,56),(25,48),(29,52),(30,61),(26,64),(23,72),(20,69),(17,73)],fill='#7e6972')
            d.line([(56,50),(58,56),(54,63),(57,66),(53,71)],fill='#665764',width=2)
        window(d,31,68,12,19,not burnt);window(d,65,66,10,16,False)
        d.polygon([(37,78),(37,64),(40,56),(46,51),(51,52),(56,59),(56,76)],fill='#886d6b',outline=edge)
        d.polygon([(40,77),(40,64),(44,57),(49,55),(52,59),(53,76)],fill='#64535e',outline='#755d63')
        d.line([(42,63),(47,58),(49,57)],fill='#a3807a')
        d.ellipse((48,68,50,70),fill=lit)
        d.polygon([(35,77),(56,75),(62,78),(58,81),(34,82),(30,80)],fill='#a68c84',outline='#77646a')
        d.line([(35,79),(56,77)],fill='#c0a08b')
    d=cell()
    # Tracery repeats the dark diamonds on Belita's brow.
    d.polygon([(28,80),(28,41),(31,29),(39,20),(48,14),(57,20),(65,29),(68,40),(68,79)],fill='#947985',outline=edge)
    d.polygon([(32,75),(32,40),(35,31),(42,24),(48,19),(55,24),(62,32),(64,40),(64,75)],fill='#9e768e',outline=edge)
    d.polygon([(35,71),(35,42),(38,32),(47,23),(56,31),(61,39),(61,71)],fill='#bf91a2',outline='#755c71')
    for y in (38,55):
        d.line([(36,y+4),(47,y-5),(61,y+3)],fill='#876777',width=2)
    d.line([(47,25),(47,71)],fill='#806272',width=2)
    for x,y in [(40,43),(54,43),(47,58)]:
        d.polygon([(x,y-6),(x+3,y),(x,y+6),(x-3,y)],fill='#e0aa80',outline='#8d6973')
        d.line([(x-1,y-1),(x,y-4)],fill='#f9cf90')
    d.rectangle((26,76,70,81),fill='#a08583',outline=edge);d.line([(28,77),(68,77)],fill='#d1ab93',width=2)
    d=cell()
    # The bell is a separate hanging part, so the rope's load can really set it swinging.
    d.polygon([(42,47),(42,41),(45,38),(51,38),(54,41),(54,47)],fill='#bd996d',outline=edge)
    d.polygon([(28,73),(34,65),(36,50),(40,44),(46,42),(53,43),(59,48),(61,64),(68,72),(67,76),(59,79),(36,78),(28,75)],fill='#b79469',outline=edge)
    d.polygon([(31,71),(37,63),(39,51),(43,46),(46,46),(43,54),(43,65),(39,72)],fill='#e0bd82')
    d.polygon([(53,46),(58,50),(60,64),(65,71),(56,70),(51,64),(50,52)],fill='#8c7161')
    d.line([(32,70),(43,72),(55,72),(65,69)],fill='#785f57',width=2)
    d.ellipse((28,71,67,78),fill='#947359',outline=edge);d.line([(30,74),(38,76),(57,76),(65,73)],fill='#e6c48a',width=2)
    d.ellipse((45,75,51,82),fill='#ba8d64',outline=edge)
    d=cell()
    # Both side uprights are beyond the foot of the real doorway.
    for x in (21,67):
        d.polygon([(x,78),(x,32),(x+3,26),(x+8,28),(x+10,34),(x+10,77),(x+7,82),(x+2,82)],fill='#896e69',outline=edge)
        d.line([(x+2,76),(x+2,36),(x+5,30)],fill='#bf9b80',width=2)
        d.rectangle((x-2,77,x+11,82),fill='#a18172',outline=edge)
    d.polygon([(17,35),(20,27),(31,21),(39,19),(45,15),(51,15),(55,19),(66,21),(77,26),(81,34),
               (76,37),(64,33),(54,28),(48,26),(40,29),(29,33),(22,37)],fill='#92758a',outline=edge)
    d.line([(21,29),(34,23),(44,20),(48,17),(53,21),(65,23),(77,29)],fill='#ccb193',width=2)
    for x in (26,69):window(d,x,45,5,9)
    d.polygon([(46,24),(49,20),(52,24),(49,28)],fill='#e3b87d',outline='#846876')
    d=cell()
    d.polygon([(23,77),(23,47),(17,42),(19,37),(26,39),(32,46),(38,37),(48,34),(57,37),(65,45),(71,39),(77,39),
               (78,44),(72,48),(72,75),(66,81),(30,81)],fill='#846275',outline=edge)
    d.polygon([(31,71),(31,48),(36,44),(42,41),(53,41),(61,46),(65,51),(64,72)],fill='#9f7083',outline='#6d5163')
    d.line([(33,68),(33,49),(40,44),(46,43)],fill='#c5949e',width=2)
    d.polygon([(38,62),(42,56),(47,51),(52,55),(57,61),(49,69)],fill='#ae8491',outline='#8b6376')
    for x,y in [(34,48),(61,49),(46,55),(35,64),(59,65)]:d.ellipse((x,y,x+2,y+2),fill='#cda784')
    d.polygon([(25,70),(34,67),(64,67),(72,72),(67,79),(30,80)],fill='#b5848c',outline=edge)
    d.line([(31,74),(65,74),(69,72)],fill='#d0a496',width=2)
    for x in (27,64):d.rectangle((x,78,x+4,84),fill='#916d64',outline=edge)
    d=cell()
    d.polygon([(24,78),(25,59),(28,56),(69,56),(73,59),(71,77),(65,80),(28,80)],fill='#987966',outline=edge)
    d.polygon([(25,59),(32,52),(65,52),(72,58),(67,62),(27,62)],fill='#bc9c7f',outline=edge)
    for x,h,col in [(33,9,'#b0b49b'),(43,14,'#a2b5ad'),(57,10,'#c5979b')]:
        y=55;d.rectangle((x-1,y-h-4,x+2,y-h),fill='#b49377',outline='#78635d')
        d.polygon([(x-2,y-h),(x+3,y-h),(x+4,y-6),(x+6,y-4),(x+5,y),(x-4,y),(x-5,y-4),(x-3,y-7)],fill=col,outline='#73666c')
        d.line([(x-2,y-5),(x-1,y-h+2)],fill='#e8dec1',width=2)
    d.line([(28,66),(68,66)],fill='#775e59');d.ellipse((47,65,51,68),fill='#d7b78a')
    d=cell()
    d.ellipse((25,78,64,85),fill=(55,53,60,74))
    d.polygon([(34,78),(36,69),(35,45),(31,37),(29,32),(31,28),(36,33),(39,41),(41,39),(45,28),
               (48,22),(52,20),(56,21),(53,24),(50,30),(48,39),(55,34),(65,32),(69,34),(63,36),(57,38),(49,45),(46,54),(45,69),(48,78),(43,82)],fill='#85776a',outline='#53565a')
    d.line([(39,76),(40,63),(39,51),(42,46),(45,40)],fill='#b79d7c',width=2)
    d.line([(60,36),(60,44),(61,46)],fill='#b99580',width=2)
    d.polygon([(54,55),(55,51),(57,47),(61,46),(64,48),(65,52),(68,55),(66,58),(55,58)],fill='#b8ac94',outline='#665c67')
    d.line([(56,55),(58,50),(60,48)],fill='#e4cfad',width=2)
    d.ellipse((59,57,62,60),fill='#ccac91',outline='#776574')
    for x,y in [(31,77),(48,79),(53,78)]:d.line([(x,y),(x-2,y-6),(x+1,y-2),(x+3,y-9)],fill='#77977a',width=2)
    for eye in (False,True):
        d=cell();d.ellipse((11,76,87,87),fill=(51,53,58,70))
        # Hooked, leafless limbs and low eyes at the foot of the tree from the ghost-town scene.
        twig='#675a68';ridge='#96818a';outline='#504b57'
        branches=[
            ([(42,70),(38,53),(30,44),(23,42),(16,35),(15,30)],7),
            ([(26,44),(25,35),(19,26),(19,20),(23,17),(25,19)],4),
            ([(40,53),(43,42),(40,29),(34,24),(32,18),(33,14)],6),
            ([(40,32),(45,24),(47,16),(46,12),(40,9),(39,6),(43,5)],4),
            ([(47,58),(54,44),(61,38),(64,28),(62,21),(63,17)],7),
            ([(58,41),(68,39),(73,33),(71,28),(68,27)],4),
            ([(62,27),(68,24),(70,19),(68,16)],3),
            ([(37,53),(32,50),(24,53),(20,58),(16,58)],4),
            ([(45,63),(52,57),(62,56),(67,50),(74,49),(78,50)],4)]
        for pts,width in branches:
            d.line(pts,fill=outline,width=width+2,joint='curve');d.line(pts,fill=twig,width=width,joint='curve')
            if width>5:d.line([(x-1,y-1) for x,y in pts[1:-1]],fill=ridge,width=2)
        d.polygon([(18,81),(26,78),(31,73),(35,70),(34,60),(31,52),(36,56),
                   (39,61),(38,53),(40,46),(43,52),(46,53),(51,48),(50,56),(48,62),
                   (51,68),(55,73),(66,76),(73,82),(61,80),(55,78),(49,80),(44,84),
                   (39,81),(34,82),(30,80),(24,83),(16,84)],fill=twig,outline=outline)
        d.line([(25,80),(32,77),(39,69),(41,57)],fill=ridge,width=2)
        d.line([(45,79),(46,72),(45,67),(48,59)],fill='#776977',width=2)
        d.line([(54,76),(60,77),(66,80)],fill='#a08b8b',width=2)
        if eye:
            for x,y in [(39,68),(46,65)]:
                d.ellipse((x-2,y-2,x+2,y+2),fill='#504853')
                d.line([(x-1,y+1),(x,y-1)],fill='#e8c184',width=2)
        for x,y in [(21,82),(32,83),(60,81),(72,82)]:
            d.line([(x-3,y),(x-3,y-3),(x,y-1),(x+2,y-4)],fill='#919369',width=2)
    d=cell()
    # Apothecary cupboards and the candle ring descend from the witch hall's working interior.
    d.polygon([(7,76),(7,39),(12,30),(27,26),(64,26),(79,30),(87,39),(87,76)],fill='#8c706a',outline=edge)
    d.polygon([(12,72),(12,40),(18,34),(30,31),(65,31),(76,34),(82,40),(82,72)],fill='#5c5059',outline='#735c60')
    for row,y in enumerate((51,67)):
        for i in range(7):
            x=19+i*9;h=7+(i*3+row)%5;col=['#b58b95','#a4aa84','#c49779','#93a39f'][(row+i)%4]
            d.rectangle((x-1,y-h,x+1,y-h+3),fill='#c2a47f',outline='#806e65')
            d.polygon([(x-1,y-h+2),(x+1,y-h+2),(x+2,y-5),(x+4,y-3),(x+3,y),(x-3,y),(x-4,y-3),(x-2,y-5)],fill=col,outline='#74656a')
            d.point((x-1,y-3),fill='#e1ceb1')
        d.rectangle((10,y+1,84,y+3),fill='#bc987b',outline='#796357')
    d.line([(10,75),(10,40),(16,33),(29,29),(64,29)],fill='#bca08b',width=2)
    d=cell()
    d.line([(47,8),(47,35)],fill='#8b715c',width=3)
    d.line([(47,18),(26,45)],fill='#a7896b',width=2);d.line([(48,18),(70,45)],fill='#a7896b',width=2)
    d.ellipse((17,39,78,55),outline='#715c5d',width=5);d.ellipse((17,38,78,53),outline='#c5a275',width=3)
    for x,y in [(21,46),(34,50),(61,50),(74,45),(45,40)]:
        d.rectangle((x-2,y-8,x+2,y),fill='#d2b78d',outline='#8e755e')
        d.polygon([(x-2,y-8),(x-3,y-11),(x,y-16),(x+2,y-13),(x+2,y-10)],fill='#e9b675',outline='#a57962')
        d.point((x,y-12),fill='#ffe6a0')
    atlas=Image.new('RGBA',(4*96,((len(pieces)+3)//4)*96))
    for i,p in enumerate(pieces):atlas.paste(p,(i%4*96,i//4*96))
    atlas.save(DIR/'worldtree-elias/journey-witch-town.png',optimize=True)


if __name__=='__main__':
    build_cast();build_town()
