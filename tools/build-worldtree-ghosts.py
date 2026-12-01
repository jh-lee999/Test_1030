"""Four field facings and three working poses for the three Ghost Marsh sisters."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps
from worldtree_seamstresses import sister

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'worldtree-elias'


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
