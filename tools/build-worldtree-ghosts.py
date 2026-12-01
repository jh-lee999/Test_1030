"""Four field facings and three working poses for the three Ghost Marsh sisters."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'worldtree-elias'
# Ink, main hair, hair light, hair ends, dress and dress light sampled by eye from the portraits.
COLORS = [
    ('#57464e', '#514448', '#726369', '#904957', '#49444b', '#994f5b'),
    ('#4b5254', '#55776f', '#759589', '#a2b6a1', '#e6e1cf', '#b1c5ba'),
    ('#4d4853', '#4c4962', '#68667c', '#68586c', '#474354', '#695b6c')
]


def sister(who, direction, pose):
    ink, hair, shine, fade, fabric, pleat = COLORS[who]
    side = direction in ('left', 'right')
    back = direction == 'up'
    # Draw into a transparent, common 64x64 field cell, at a fixed foot pivot.
    frame = Image.new('RGBA', (64, 64))
    ImageDraw.Draw(frame).ellipse((15,54,49,59), fill=(66,54,65,52))
    coat = Image.new('RGBA', (64,64))
    pen = ImageDraw.Draw(coat)
    def shape(nodes, color, edge=ink): pen.polygon(nodes, fill=color, outline=edge)
    def line(nodes, color, w=1): pen.line(nodes, fill=color, width=w, joint='curve')
    def oval(box, color, edge=None): pen.ellipse(box, fill=color, outline=edge)
    skin = '#f3d2c1'
    blush = '#e5a599'
    # Keep the weight of the long, straight hair even in profile.
    shape([(14,23),(19,16),(29,13),(41,15),(48,21),(50,29),(50,42),(51,50),
           (48,55),(44,54),(41,56),(32,55),(24,55),(18,56),(15,53),(13,45)], hair)
    shape([(15,37),(20,42),(27,46),(39,43),(47,37),(49,38),(49,49),(47,54),
           (43,52),(40,55),(33,53),(24,54),(19,55),(16,52)], fade, None)
    for x in (19,43):
        line([(x,34),(x-1,43),(x+1,50)], shine if who==1 else pleat)
    for x in (26,35):
        shape([(x,46),(x+4,46),(x+5,53),(x+4,56),(x,57),(x-1,54)], '#a18c8a')
        line([(x,56),(x+4,55)], '#654f59',2)
    shape([(25,34),(29,32),(36,32),(39,35),(39,39),(41,44),(44,50),
           (42,52),(38,51),(36,53),(30,52),(25,53),(20,51),(22,46),(24,40)],fabric)
    shape([(35,36),(38,38),(37,42),(41,50),(38,50),(36,52),(33,50),(31,50)],pleat,None)
    line([(22,49),(26,51),(31,50),(36,51),(41,50)], pleat)
    if not back and who!=1:
        shape([(23,35),(27,33),(30,35),(29,39),(26,40)],skin)
    # Bare forearms in front of their own hair. All three have different hands at the bench.
    arm = 2 if pose==2 else 0
    if side:
        shape([(25,37),(29,38),(29,42),(24,45-arm),(19,43-arm),(19,40-arm),(23,40)],skin)
    else:
        shape([(22,36),(26,37),(25,42),(21,45-arm),(18,44-arm),(18,41-arm)],skin)
        shape([(38,36),(42,35),(43,40-arm),(45,43-arm),(43,46-arm),(39,44-arm)],skin)
    if who==0 and not back:
        # Maison's fingertips meet her mouth when she's holding the panel.
        shape([(20,43),(23,43),(26,37-arm),(26,33-arm),(24,32-arm),(22,34-arm),(21,38)],skin)
    if who!=1:
        for x,y in ([(24,39),(23,42)] if side else [(40,38),(41,41),(42,43)]):
            line([(x-1,y-arm),(x+2,y-1-arm)],'#a79192')
    # The three original portraits hide the eyes. The cheeks and tiny mouth carry the expression.
    shape([(12,25),(16,19),(25,16),(36,15),(45,19),(49,25),(50,31),(48,35),
           (44,38),(36,40),(26,40),(19,40),(14,38),(11,35),(10,31)], skin)
    if not back:
        oval((12,32,21,38),blush);oval((36,32,45,37),blush)
        x=20 if side else 28
        line([(x,36),(x+2,37),(x+4,36)],'#a07172')
    # A slight hooked cowlick belongs to all three sisters.
    shape([(29,16),(28,12),(30,8),(33,6),(37,7),(33,8),(32,10),(33,14)], hair)
    if back:
        shape([(11,30),(12,23),(16,17),(22,14),(29,13),(40,13),(46,17),(50,24),
               (50,35),(51,44),(50,51),(47,53),(45,51),(42,54),(40,51),(37,54),
               (34,52),(30,54),(26,51),(23,53),(21,50),(17,52),(13,49)],hair)
        shape([(14,40),(19,43),(25,42),(31,45),(39,42),(48,39),(49,47),
               (47,51),(45,49),(42,52),(39,50),(36,52),(34,50),(30,52),(26,49),(23,51),(19,48),(15,49)],fade,None)
        line([(16,26),(19,21),(24,17),(29,16)],shine,2)
        for x in (20,29,39):line([(x,30),(x+1,36),(x,43)],shine)
    else:
        shape([(10,32),(10,26),(12,22),(15,18),(20,15),(26,13),(37,12),(44,14),
               (48,18),(51,24),(50,31),(48,37),(46,42),(43,46),(42,43),(43,37),
               (43,31),(39,32),(37,34),(36,32),(33,34),(30,33),(27,35),(26,33),
               (23,35),(21,34),(18,35),(17,34),(14,36),(13,34),(11,35)],hair)
        shape([(12,28),(16,21),(21,17),(29,15),(39,15),(35,17),(28,17),(22,20),(16,25)],shine,None)
        line([(13,32),(16,32),(18,33),(21,32),(24,32),(26,31)],ink)
        for x,y in ((19,21),(23,19),(34,19)):
            line([(x,y),(x+2,y-1)],'#b6aea0' if who==1 else '#9a8c88',2)
        if side:
            shape([(29,16),(38,15),(45,17),(49,22),(50,33),(49,43),(51,51),(47,53),
                   (44,51),(42,54),(39,51),(38,43),(37,36),(34,33),(30,32),(32,25)],hair)
            shape([(39,38),(42,41),(48,38),(48,45),(49,50),(47,52),(44,50),(42,52),(40,49)],fade,None)
            line([(37,19),(41,22),(43,28)],shine,2)
    # Familiar ivory skull clasps, with underside teeth and one large dark socket.
    sx,sy=(44,17) if back else (42,19) if side else (43,19)
    shape([(sx-6,sy-3),(sx-4,sy-6),(sx,sy-7),(sx+4,sy-6),(sx+7,sy-3),
           (sx+8,sy+1),(sx+6,sy+4),(sx+6,sy+7),(sx+4,sy+7),(sx+3,sy+5),
           (sx+2,sy+8),(sx,sy+7),(sx-1,sy+5),(sx-3,sy+5),(sx-6,sy+2)],'#eee6d5')
    oval((sx-2,sy-1,sx+3,sy+2),ink)
    line([(sx-4,sy-3),(sx-2,sy-5),(sx+1,sy-5)],'#fff4dd')
    # A brass shuttle, silver shears and Veroo's treadle hand distinguish their jobs.
    if pose==2 and not back:
        x=19 if side else 41
        if who==0:
            shape([(x-5,44),(x-3,41),(x+3,41),(x+4,43),(x-2,45)],'#bd916a')
            line([(x-2,42),(x+1,42)],'#f4ddac')
        if who==1:
            line([(x-1,43),(x+1,39),(x+5,36)],'#e4d9b9',2)
            line([(x,42),(x-2,39),(x-2,36)],'#a8bcbc',2)
            oval((x-3,42,x,45),'#8a817c',ink)
        if who==2:line([(x-1,43),(x+2,42),(x+4,40)],'#d4b18b',2)
    if direction=='right': coat=ImageOps.mirror(coat)
    frame.alpha_composite(coat,(0,int(pose==1)))
    return frame


def mantle(face, walking):
    # Separate garment overlay, registered at Butter's foot anchor. Her head, ears and face remain visible.
    im=Image.new('RGBA',(64,64));d=ImageDraw.Draw(im)
    f='#e9dec9';p='#f8eed7';s='#baa9a0';edge='#796a70';dot='#8b7974'
    def poly(points, color, outline=edge):d.polygon(points,fill=color,outline=outline)
    k=walking
    if face=='up':
        poly([(21,41),(27,39),(34,41),(41,39),(45,42),(44,47),(46+k,52),(42,52),(42,55),
              (37,53),(34,55),(30,53),(26,55),(24,52),(19-k,54),(20,49),(18,47)],f)
        poly([(22,44),(26,46),(30,46),(34,48),(39,46),(43,44),(42,48),(38,51),(33,51),(26,49)],s,None)
        marks=[(23,44),(29,45),(37,46),(41,43),(27,51)]
    else:
        side=face=='left'
        poly([(19,43),(23,41),(27,42),(31,44),(36,44),(41,40),(45,42),(46,46),
              (43,49),(43+k,54),(40,55),(39,52),(38,49),(34,48),(31,49),(28,48),
              (27,52),(25-k,56),(21-k,55),(22,50),(18,48)],f)
        poly([(20,45),(23,45),(27,47),(30,47),(31,45),(36,46),(40,43),(44,43),
              (43,46),(39,47),(35,49),(31,48),(27,49),(23,47),(20,47)],p,None)
        if side:
            poly([(28,44),(33,42),(39,40),(44,42),(45,47),(43,49),(44+k,54),(40,54),
                  (38,52),(34,54),(33,52),(30,53),(30,48),(27,47)],f)
        marks=[(22,45),(27,45),(37,45),(42,43),(24-k,51),(40+k,51)]
    for x,y in marks:
        d.line([(x,y),(x+1,y+1),(x+2,y)],fill=dot,width=1)
    if face=='right':im=ImageOps.mirror(im)
    return im


if __name__=='__main__':
    directions=('down','left','right','up')
    sprites=Image.new('RGBA',(256,704))
    for col, face in enumerate(directions):
        for actor in range(3):
            for pose in range(3):
                sprites.paste(sister(actor,face,pose),(col*64,(actor*3+pose)*64))
        for phase in range(2):sprites.paste(mantle(face,phase),(col*64,(9+phase)*64))
    sprites.save(OUT/'journey-ghosts.webp',lossless=True,method=6)
