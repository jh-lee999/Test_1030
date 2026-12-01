"""Paired royal windows, their wheeled prism, and Erpin with her opal diadem."""
from PIL import Image,ImageDraw,ImageOps

DARK='#766967'
LEAD='#817b77'
BRASS='#b79367'
GILT='#e6c78b'
CREAM='#f6e4b6'


def facet(piece,points,col,trace):
    piece.shape(points,col,LEAD)
    piece.line([points[i] for i in trace],'#e8e6be',1)


def glass_cart(p):
    p.shade(64,112,30,5)
    for x,y in [(44,105),(85,105),(50,111),(80,111)]:
        p.oval((x-6,y-5,x+6,y+4),'#766961',DARK)
        p.oval((x-4,y-4,x+4,y+2),'#c3a276','#897a64')
        p.oval((x-1,y-2,x+1,y+1),'#756f66')
    p.shape([(32,99),(64,94),(94,98),(96,105),(67,110),(34,106)],'#bbae8b',DARK)
    p.line([(34,100),(66,104),(94,100)],'#eed7a7',2)
    p.shape([(59,99),(61,86),(61,70),(66,65),(69,73),(67,89),(73,99),(66,102)],BRASS,DARK)
    p.line([(63,94),(64,73)],GILT,2)
    # One rose-coloured leaf faces the door; the upright blue leaf directs light north.
    facet(p,[(64,77),(51,78),(38,69),(34,51),(30,37),(48,42),(59,47),(66,57)],'#b2c8b8',[3,4,5])
    facet(p,[(37,44),(50,50),(57,63),(62,73),(49,63)],'#9fbbac',[0,1])
    p.line([(36,44),(48,57),(59,68),(64,77)],'#eee1aa',2)
    p.line([(42,54),(41,63)],'#dae0c2');p.line([(51,61),(55,53)],'#dce4c3')
    facet(p,[(64,76),(68,55),(80,49),(98,48),(92,65),(83,75),(72,79)],'#d7b2a4',[1,2,3])
    facet(p,[(68,73),(76,63),(89,55),(86,65),(77,73)],'#bc9495',[0,1])
    p.line([(67,76),(80,64),(93,54)],CREAM,2)
    p.diamond(65,77,4,5,'#f1d9a0',DARK)
    p.line([(46,93),(44,101)],DARK,2);p.line([(81,92),(83,98)],DARK,2)


def window_frame(p,seed=False):
    left,right=40,88
    p.shade(65,111,25,4)
    p.shape([(left-4,108),(left-3,70),(42,57),(50,49),(59,47),(64,41),(70,47),(77,50),(86,57),(right+2,68),(right+5,108)],'#c4c5b4','#7b898a')
    p.line([(38,97),(39,69),(44,58),(54,49),(62,46),(64,43)],'#e4debf',3)
    p.shape([(43,99),(44,70),(48,61),(56,55),(64,50),(72,55),(80,61),(85,69),(85,99)],'#758b89','#718183')
    p.shape([(47,96),(48,70),(53,62),(64,55),(75,62),(81,70),(81,96)],'#9bafb1','#c3bc9e')
    p.line([(49,72),(61,75),(65,89),(79,95)],'#798d8c',2);p.line([(76,65),(71,76),(79,83)],'#798d8c',2)
    if seed:
        p.shape([(64,60),(73,70),(74,80),(69,87),(63,91),(55,85),(53,77),(56,68)],'#c29e94',LEAD)
        p.line([(62,65),(67,72),(66,81),(63,88)],'#e0bba3',2)
        p.line([(56,77),(62,81),(65,82)],'#d6afa0')
    else:
        p.shape([(53,85),(55,74),(61,67),(72,63),(77,60),(76,71),(72,80),(66,85),(59,87)],'#a4bd9f',LEAD)
        p.line([(53,91),(59,82),(67,76),(75,65)],'#d6cf9f',2)
        p.line([(62,80),(61,73)],'#8a9e8c');p.line([(68,76),(74,74)],'#899c8a')
    p.box((37,100,92,104),'#c5c8b6');p.box((37,100,92,101),'#e4dfc0')
    p.shape([(40,105),(89,105),(94,110),(36,110)],'#a1ada6','#879692')
    p.line([(40,107),(88,107)],'#d7d7bd')


def crest(p):
    p.line([(42,75),(64,82),(86,75)],BRASS,2)
    for dx in (-1,1):
        for i in range(3):
            x=64+dx*(7+i*6);y=78-i*2
            p.leaf(x,y,dx*(4+i),-8-i,'#b9c5a2','#909b89')
    p.diamond(64,72,7,10,'#c2d2ca',LEAD)
    p.line([(61,71),(63,66),(66,69)],'#f7e9ba',2)


def crown(d,x,y,scale=1,back=False):
    def pts(v):return [(round(x+a*scale),round(y+b*scale)) for a,b in v]
    d.polygon(pts([(-11,-1),(-7,0),(-2,-2),(1,-3),(5,-1),(9,0),(11,-1),(10,3),(5,2),(0,0),(-5,2),(-10,3)]),fill='#dbb57a',outline='#946a57')
    d.line(pts([(-9,0),(-5,1),(-1,-1),(1,-2),(6,0),(9,0)]),fill='#fce0a0')
    if not back:
        d.polygon(pts([(0,-3),(2,-1),(1,1),(-1,1),(-2,-1)]),fill='#b9d4d3',outline='#a2816a')
        d.point((round(x),round(y-scale)),fill='#f6edcf')


def eye(d,x,y,pose):
    # Single amber-pink pupil and the brow are visible even at the original 64-pixel scale.
    if pose==1:
        d.rectangle((x-1,y-1,x+2,y+2),fill='#f9cfb4');d.line([(x-1,y),(x,y+1),(x+2,y)],fill='#6d4541')
    else:
        d.polygon([(x-2,y-1),(x-1,y-2),(x+1,y-2),(x+2,y-1),(x+1,y+2),(x-1,y+2)],fill='#834c48')
        d.point((x,y), fill='#b15a56');d.point((x,y+1),fill='#d78566')
        d.point((x-1,y-1),fill='#fff2cf')


def erpin_sheet(uncrowned):
    sheet=Image.new('RGBA',(256,576))
    for group in range(3):
        for pose in range(3):
            for col in range(4):
                tile=uncrowned.crop((col*64,pose*64,col*64+64,pose*64+64))
                if col==2:tile=ImageOps.mirror(tile)
                d=ImageDraw.Draw(tile);side=col in (1,2);back=col==3
                # Register to the existing head's slight bob rather than moving the feet.
                box=tile.getchannel('A').point(lambda v:255 if v>100 else 0).getbbox();dy=box[1]-(15 if side else 14 if back else 13)
                if not back:
                    for x in ([20] if side else [26,37]):eye(d,x,32+dy,pose if group!=2 else 0)
                    if group==2 or pose==2:
                        x=17 if side else 32
                        d.line([(x-1,35+dy),(x,36+dy),(x+1,35+dy)],fill='#9e5c58')
                # A small blue opal sits inside Erpin's staff in the original portrait.
                if not side and not back:
                    d.polygon([(15,19+dy),(18,22+dy),(15,26+dy),(13,23+dy)],fill='#c4d5cc',outline='#947e74')
                    d.line([(15,20+dy),(16,22+dy)],fill='#f2e5ba')
                if group==1 or group==2 and pose==0:
                    crown(d,27 if side else 32,17+dy,.77 if side else 1,back)
                if group==2:
                    # A white cuff and open hand meet Butter's fur hem; the diadem leaves the head.
                    if side:hx,hy=17,43
                    elif back:hx,hy=22,44
                    else:hx,hy=39,43
                    reach=(0,2,4)[pose];hx-=reach if side else -reach//2;hy-=pose
                    d.polygon([(hx+3,hy+3),(hx-1,hy+4),(hx-4,hy+1),(hx-4,hy-2),(hx-2,hy-3),(hx,hy-1),(hx+3,hy-1)],fill='#fbe0c3',outline='#916956')
                    d.line([(hx+1,hy+2),(hx+4,hy)],fill='#f4eee0',width=2)
                    if pose:crown(d,hx-2,hy-3-pose,.68,False)
                if col==2:tile=ImageOps.mirror(tile)
                sheet.paste(tile,(col*64,(group*3+pose)*64))
    return sheet
