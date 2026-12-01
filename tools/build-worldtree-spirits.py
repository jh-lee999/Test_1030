"""Build the field cast for the lake and Gabia's cave at their native cell size."""
from pathlib import Path
from PIL import Image
from worldtree_gabia import gabia
from worldtree_lake_spirits import naia, ifrit

dest=Path(__file__).resolve().parents[1]/'assets/worldtree-elias/journey-spirits.webp'
sheet=Image.new('RGBA',(256,704))
for col,face in enumerate(('down','left','right','up')):
    for offset,paint in [(0,naia),(3,ifrit),(6,gabia)]:
        for pose in range(3):
            sheet.paste(paint(face,pose),(col*64,(offset+pose)*64))
    sheet.paste(naia(face,3),(col*64,9*64))
    sheet.paste(ifrit(face,3),(col*64,10*64))
sheet.save(dest,lossless=True,method=6)
