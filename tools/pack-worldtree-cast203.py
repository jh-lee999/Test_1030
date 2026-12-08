"""Pack complete generated key drawings. No recoloring, pixel repaint or rigging.

The source has uneven gutters: explicit sprite windows avoid cutting a neighbour
at an assumed equal-column boundary. One scale per species, shared by ALL its
views and actions. Only atlas placement, uniform sampling and whole-cell flips.
"""
from pathlib import Path
from PIL import Image
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/worldtree-plush/cast203'
CELL, UNIT, PAD = 128, 96, 16
SPANS = [
    [[41,162],[236,351],[413,537],[599,728],[765,936],[992,1125],[1176,1315]],
    [[23,182],[211,368],[398,556],[594,747],[768,953],[987,1130],[1170,1326]],
    [[18,188],[224,354],[397,563],[595,741],[765,954],[977,1130],[1168,1327]],
    [[18,177],[219,346],[406,558],[601,735],[775,937],[979,1124],[1176,1326]],
    [[9,176],[206,355],[402,576],[598,741],[748,942],[970,1113],[1171,1344]],
    [[34,162],[224,339],[414,540],[608,728],[800,925],[995,1118],[1187,1309]],
    [[30,252],[289,456],[489,708],[735,928],[949,1171],[1191,1401],[1421,1634]],
    [[37,230],[282,450],[502,685],[736,906],[944,1148],[1202,1387],[1430,1624]],
    [[33,216],[268,451],[514,699],[738,912],[948,1154],[1197,1377],[1446,1633]],
    [[31,229],[282,460],[504,690],[733,928],[953,1154],[1205,1393],[1426,1624]],
]
NAMES = ['fork','raccoon','stone','pumpkin','bear','drop','drone','guard','wizard','raider']
HEIGHTS = [48,46,43,42,49,45,37,50,55,54]


def drawings(master, row, rows, spans):
    top, bottom = round(row * master.height / rows), round((row + 1) * master.height / rows)
    keys = []
    for left, right in spans:
        window = (max(0,left-2),top,min(master.width,right+2),bottom)
        image = master.crop(window)
        alpha = image.getchannel('A')
        box = alpha.point(lambda a: 255 if a >= 96 else 0).getbbox()
        assert box, (row, window)
        # Ground anchor metadata, never a per-pose resize. Feet are measured at
        # the last eight opaque rows; a projecting weapon cannot centre the body.
        pixels = alpha.load()
        points = [(x,y) for y in range(max(box[1],box[3]-8),box[3])
                  for x in range(box[0],box[2]) if pixels[x,y] >= 96]
        ax = sum(x for x,y in points) / len(points)
        keys.append({'image':image, 'window':window, 'anchor':[ax,box[3]], 'opaque':box})
    return keys


def build():
    field = Image.open(OUT/'field-keys.png').convert('RGBA')
    special = Image.open(OUT/'patrol-keys.png').convert('RGBA')
    atlases = {'small-foes.webp':Image.new('RGBA',(7*CELL,6*CELL)),
               'journey-patrols.webp':Image.new('RGBA',(7*CELL,2*CELL)),
               'journey-mountain-foes.webp':Image.new('RGBA',(7*CELL,2*CELL))}
    meta = {'cell':CELL,'unit':UNIT,'padding':PAD,'columns':7,'faces':['down','left','right','up'],
            'keyColumns':['front','left','back','leftWind','leftContact','frontContact','backContact'],
            'method':'Seven complete source keys per species, packed once each. Direction/action lookup and whole-cell mirroring happen at draw time. Read-only whole-body Canvas motion; not twelve independently painted frames.',
            'species':{},'files':{}}
    for i, name in enumerate(NAMES):
        keys = drawings(field if i<6 else special,i if i<6 else i-6,6 if i<6 else 4,SPANS[i])
        target_foot = PAD + UNIT * (57/64 if i in (6,7) else 67/80)
        native = 64 if i in (6,7) else 80
        height = keys[0]['opaque'][3]-keys[0]['opaque'][1]
        scale = HEIGHTS[i] / native * UNIT / height
        if name == 'drone':
            # The camera/ground-hit alignment uses the HULL centre, not its fin
            # or emitters. These are source-space design landmarks per key.
            centres = [(141,147),(371,145),(599,144),(835,150),(1057,152),(1295,149),(1529,146)]
            for key,(x,y) in zip(keys,centres):
                key['anchor'] = [x-key['window'][0],y-key['window'][1]]
            target_foot = CELL/2
            scale = .38
        # One species-wide safety reduction, never fit individual poses.
        for key in keys:
            l,t,r,b = key['opaque'];ax,ay = key['anchor']
            for extent,available in [(ax-l,CELL/2-4),(r-ax,CELL/2-4),(ay-t,target_foot-4),(b-ay,CELL-target_foot-4)]:
                if extent>0: scale=min(scale,available/extent)
        cells=[]
        for key in keys:
            image=key['image'];w,h=round(image.width*scale),round(image.height*scale)
            resized=image.resize((w,h),Image.Resampling.LANCZOS)
            pos=(round(CELL/2-key['anchor'][0]*scale),round(target_foot-key['anchor'][1]*scale))
            cell=Image.new('RGBA',(CELL,CELL));cell.alpha_composite(resized,pos)
            bounds=cell.getchannel('A').point(lambda a:255 if a>=24 else 0).getbbox()
            assert bounds and min(bounds[0],bounds[1],CELL-bounds[2],CELL-bounds[3])>=2,(name,bounds)
            cells.append(cell)
        filename='small-foes.webp' if i<6 else 'journey-patrols.webp' if i<8 else 'journey-mountain-foes.webp'
        species_row=i if i<6 else i-6 if i<8 else i-8
        for key,cell in enumerate(cells):
            atlases[filename].paste(cell,(key*CELL,species_row*CELL))
        meta['species'][name]={'sheet':filename,'row':species_row,'scale':scale,'anchor':[CELL/2,target_foot],
                               'source':'field-keys.png' if i<6 else 'patrol-keys.png',
                               'sourceKeys':[{k:v for k,v in key.items() if k!='image'} for key in keys]}
    for filename,image in atlases.items():
        image.save(OUT/filename,lossless=True,method=6)
    for name in ['field-keys.png','patrol-keys.png',*atlases]:
        data=(OUT/name).read_bytes();im=Image.open(OUT/name)
        meta['files'][name]={'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'width':im.width,'height':im.height}
    (OUT/'atlas.json').write_text(json.dumps(meta,indent=2)+'\n')
    print(json.dumps({name:info['bytes'] for name,info in meta['files'].items()}))


if __name__ == '__main__':
    build()
