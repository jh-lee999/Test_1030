"""Maison, Sari and Veroo at the same 64-pixel field scale as Butter."""
from PIL import Image, ImageDraw, ImageOps

PALETTES=[
    ('#51434b','#493b41','#6d565b','#824453','#a95263','#443a43','#93475a'),
    ('#4c5651','#62867c','#8eab96','#80a89a','#b3c5a8','#e5e4d5','#aabfad'),
    ('#484353','#484459','#6d647b','#464557','#70617a','#4a4257','#67566d')
]
SKIN='#f2d6c4'
BLUSH='#e9acaa'


def sister(who,face,pose):
    ink,hair,shine,end,glow,cloth,fold=PALETTES[who]
    back=face=='up';side=face in ('left','right')
    sprite=Image.new('RGBA',(64,64))
    d=ImageDraw.Draw(sprite)
    def shape(points,color,edge=ink):d.polygon(points,fill=color,outline=edge)
    def line(points,color,w=1):d.line(points,fill=color,width=w,joint='curve')
    def oval(bounds,color,edge=None):d.ellipse(bounds,fill=color,outline=edge)
    # Each little cowlick and the two bottom locks are part of the hair silhouette in profile.
    shape([(14,26),(18,18),(25,15),(37,13),(44,16),(49,22),(51,30),(50,40),(52,49),(51,55),
           (48,54),(46,57),(43,56),(41,54),(37,57),(28,56),(24,55),(21,57),(16,56),(14,54),(13,44)],hair)
    shape([(15,39),(19,44),(26,46),(34,45),(41,43),(47,40),(49,38),(49,48),(51,53),(47,54),
           (46,56),(42,53),(38,55),(30,55),(26,53),(20,56),(16,54)],end,None)
    line([(17,47),(18,53),(20,53)],glow)
    line([(44,49),(44,53),(46,54)],glow)
    for x in (25,34):
        shape([(x,50),(x+5,49),(x+5,54),(x+4,57),(x,57),(x-1,55)],'#c2a59d')
        line([(x-1,55),(x,57),(x+4,56)],'#77626a',2)
    if who==1:
        shape([(25,34),(30,34),(32,37),(35,34),(39,34),(40,40),(39,43),(42,50),(44,53),
               (40,54),(37,53),(34,54),(30,53),(27,54),(20,53),(23,48),(24,43)],cloth)
        shape([(35,37),(38,36),(38,43),(41,51),(43,53),(38,52),(35,53),(32,51)],fold,None)
        line([(24,51),(28,52),(31,51)],'#f9ebd8')
    else:
        shape([(23,36),(28,33),(34,33),(39,34),(40,38),(39,42),(43,50),(44,53),
               (40,53),(38,55),(33,54),(30,54),(26,55),(21,54),(21,52),(23,46)],cloth)
        shape([(38,36),(40,39),(38,43),(42,50),(43,53),(39,52),(37,54),(34,52),(32,53),(33,47)],fold,None)
        if who==0:line([(25,39),(26,46),(24,51)],'#965364',2)
        else:line([(25,47),(23,52),(27,52)],'#766479')
    # Behind the profile cheek, a far shoulder can still peek out when she reaches for the loom.
    reach=pose==2
    if side:
        shape([(25,36),(29,38),(28,43),(23,46),(18,46),(17,43),(21,42)],SKIN)
    elif not back:
        shape([(22,36),(26,37),(26,41),(22,47),(18,48),(16,45),(19,41)],SKIN)
        shape([(38,36),(42,36),(43,40),(44,43),(42,46),(39,45),(38,42)],SKIN)
    else:
        for x in (19,39):
            shape([(x,38),(x+3,37),(x+5,40),(x+4,44),(x+2,45),(x-1,42)],SKIN)
    # Blunt fringe and the broad peach cheeks stay prominent at field size.
    if not back:
        shift=-3 if side else 0
        oval((11+shift,17,50+shift,40),SKIN,ink)
        oval((11+shift,30,23+shift,38),BLUSH);oval((35+shift,30,47+shift,37),BLUSH)
        line([(13+shift,34),(16+shift,34)],'#f8c8b8')
        mx=22 if side else 29;my=35
        if who==0:
            shape([(mx-3,my-1),(mx-1,my),(mx+4,my-1),(mx+3,my+2),(mx,my+3),(mx-2,my+2)],'#a56e72',None)
            line([(mx-1,my+2),(mx+2,my+2)],'#e5a4a2')
        elif who==1:line([(mx-2,my),(mx,my+1),(mx+3,my-1)],'#956c6c')
        else:line([(mx-2,my+1),(mx,my+1),(mx+2,my)],'#997571')
        if pose==1:line([(mx-1,my+1),(mx+1,my+1)],'#c09688')
    # The clasp sits on the wearer's left; turning reveals the opposite, unclasped lock.
    cap=[(10,31),(10,25),(13,19),(17,15),(23,12),(29,11),(38,12),(45,15),(49,20),(51,26),
         (51,32),(49,39),(47,43),(44,45),(44,40),(45,35),(44,31),(40,33),(38,31),(35,33),
         (31,33),(28,32),(25,33),(22,33),(20,32),(17,33),(14,33),(13,34),(11,33)]
    if back:
        shape([(11,28),(14,21),(18,17),(24,13),(32,12),(40,13),(46,17),(50,23),(51,29),
               (50,39),(48,49),(49,53),(46,54),(42,52),(39,55),(34,53),(28,55),(24,53),(20,55),
               (16,52),(14,44),(13,36)],hair)
        shape([(16,41),(21,44),(28,45),(36,45),(42,44),(48,40),(47,47),(48,52),(44,51),(40,54),
               (34,52),(29,54),(23,52),(20,53),(17,50)],end,None)
        line([(18,26),(21,20),(29,15),(36,15)],shine,2)
        line([(34,21),(37,25),(38,33),(37,40)],shine)
    else:
        shape(cap,hair)
        shape([(13,24),(17,17),(23,14),(28,13),(35,13),(30,15),(24,16),(18,20),(16,24)],shine,None)
        if who==1:line([(16,23),(19,20),(22,20)],'#bdc8a6',2)
        else:line([(17,22),(19,20),(22,19)],'#a7958b' if who==0 else '#93879a',2)
        line([(25,16),(27,15),(29,15)],'#bbad98' if who==1 else '#99848b')
        line([(15,30),(18,31),(21,31),(23,30)],ink)
        if not side:line([(31,28),(34,31),(38,31)],ink)
        if side:
            shape([(28,16),(35,13),(43,15),(48,19),(51,25),(51,33),(49,41),(49,48),(51,52),
                   (47,54),(43,52),(41,55),(37,52),(37,45),(36,39),(34,34),(29,31),(31,25)],hair)
            shape([(38,40),(43,42),(48,38),(47,46),(49,51),(47,52),(44,50),(41,53),(39,51)],end,None)
            line([(36,18),(42,20),(45,25)],shine,2)
    # A narrow flyaway is kept separate from the skull, like the original silhouette.
    line([(31,13),(30,10),(31,7),(34,6),(36,7)],ink,2)
    if who==1:
        line([(45,16),(49,13),(54,13),(57,15)],ink,2);line([(51,14),(54,15),(56,17)],shine,2)
    near=face!='right'
    if near:
        sx,sy=(20,20) if back else (43,18)
        shape([(sx-5,sy-3),(sx-3,sy-6),(sx+1,sy-7),(sx+5,sy-5),(sx+7,sy-2),(sx+8,sy+2),
               (sx+7,sy+4),(sx+5,sy+5),(sx+5,sy+8),(sx+3,sy+8),(sx+2,sy+6),(sx+1,sy+8),
               (sx-1,sy+7),(sx-1,sy+5),(sx-4,sy+4),(sx-6,sy+1)],'#eee7d9')
        oval((sx-2,sy-2,sx+3,sy+2),'#62494e' if who==0 else '#574952')
        line([(sx-4,sy-3),(sx-2,sy-5),(sx+1,sy-5)],'#fff7e6',2)
    else:
        shape([(44,18),(47,18),(49,20),(49,23),(48,24),(46,21)],'#c9bbb0',None)
    # Each sister holds a different stretch of the seam instead of all waving the same hand.
    if not back:
        if who==0:
            if reach:
                shape([(23,38),(26,39),(24,43),(21,45),(14,43),(13,41),(17,40),(21,41)],SKIN)
                line([(12,40),(16,41),(23,40)],'#c8b79d',2);line([(15,41),(21,41)],'#f7e6c3')
            else:
                shape([(19,45),(21,40),(22,36),(24,34),(26,35),(24,40),(25,43),(23,46)],SKIN)
                line([(22,41),(25,42)],'#ab8990')
        elif who==1:
            ax=19 if side else 41;ay=40-(3 if reach else 0)
            shape([(ax-2,ay),(ax+1,ay-1),(ax+3,ay+1),(ax+3,ay+4),(ax,ay+6),(ax-3,ay+4)],SKIN)
            line([(ax-2,ay+3),(ax+2,ay+4)],'#7d8982',2)
            if reach:
                line([(ax+2,ay+1),(ax+5,ay-1),(ax+8,ay-5)],'#dce3ce',2)
                line([(ax+2,ay),(ax+3,ay-4),(ax+5,ay-7)],'#89a5a3',2)
                oval((ax-2,ay,ax+1,ay+3),'#9a8271',ink)
        else:
            ax=20 if side else 39
            shape([(ax-2,36),(ax+1,37),(ax+2,41),(ax+5,41 if reach else 45),
                   (ax+4,44 if reach else 48),(ax+1,45 if reach else 48),(ax-1,43),(ax-3,40)],SKIN)
            for j in (0,3,6):line([(ax-2+j//3,38+j),(ax+2+j//3,37+j)],'#9c8c90')
            if reach:line([(ax+3,43),(ax+8,45),(ax+10,47)],'#c9ac80',2)
    if back and reach:
        if who==0:
            shape([(17,39),(20,40),(20,44),(14,47),(10,45),(12,42)],SKIN)
            line([(9,44),(14,44),(19,42)],'#d3baa0',2)
        elif who==1:
            shape([(47,38),(50,37),(53,39),(51,44),(47,43)],SKIN)
            line([(51,40),(54,37),(56,32)],'#e1e2cb',2);line([(52,40),(52,34)],'#8caaa6',2)
        else:
            shape([(47,39),(50,41),(53,43),(51,46),(47,44)],SKIN)
            line([(47,41),(50,42)],'#95868c');line([(51,44),(55,45),(57,48)],'#c6a97f',2)
    if face=='right':sprite=ImageOps.mirror(sprite)
    out=Image.new('RGBA',(64,64));ImageDraw.Draw(out).ellipse((16,54,49,59),fill=(63,58,65,49))
    out.alpha_composite(sprite,(0,int(pose==1)));return out
