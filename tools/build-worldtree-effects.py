"""Bake the campaign's eight-cel pixel effects. Run with Python and Pillow."""
from math import cos, sin, pi
from pathlib import Path
from PIL import Image, ImageDraw

CELL = 64
SUN = ('#684036', '#de813e', '#ffca65', '#fff5cc')
ICE = ('#42506a', '#6596ad', '#a5e9e6', '#f2fff0')
LEAF = ('#45553a', '#6c8550', '#a3bd64', '#deea9a')
WOOD = ('#573d42', '#96634d', '#dc9b65', '#ffdaa1')
ROSE = ('#552c4b', '#a13960', '#e55775', '#ffe4d9')
VIOLET = ('#513852', '#996998', '#dfabdc', '#fff2df')
DUST = ('#796058', '#a48a70', '#d3b996', '#f0dab4')
MINT = ('#396962', '#6eaa89', '#abe1ac', '#efffc9')
TAU = 2*pi


def poly(d, points, color):
    d.polygon([(round(x), round(y)) for x, y in points], fill=color)


def spark(d, x, y, size, pal):
    if size < 1:
        return
    def cross(r, ink):
        poly(d, [(x,y-r), (x+r*.23,y-r*.23), (x+r*.76,y),
                 (x+r*.23,y+r*.21), (x,y+r), (x-r*.22,y+r*.21),
                 (x-r*.76,y), (x-r*.22,y-r*.23)], ink)
    cross(size, pal[1])
    cross(size*.74, pal[3])


def chip(d, x, y, length, width, angle, pal):
    if length < 1:
        return
    ux, uy = cos(angle)*length, sin(angle)*length
    vx, vy = -sin(angle)*width, cos(angle)*width
    points = [(x-ux,y-uy), (x+vx,y+vy), (x+ux,y+uy), (x-vx,y-vy)]
    poly(d, points, pal[0])
    poly(d, [(x-ux*.7,y-uy*.7),(x+vx*.73,y+vy*.73),(x+ux*.73,y+uy*.73)],pal[2])
    d.point((round(x-vx*.28),round(y-vy*.28)), fill=pal[3])


def ribbon(d, path, widths, ink):
    # Offset both banks perpendicular to the path, tapering to fine points.
    left, right = [], []
    for i, (x,y) in enumerate(path):
        a,b = path[max(i-1,0)],path[min(i+1,len(path)-1)]
        dx,dy = b[0]-a[0],b[1]-a[1]
        norm=max(.01,(dx*dx+dy*dy)**.5)
        nx,ny=-dy/norm*widths[i],dx/norm*widths[i]
        left.append((x+nx,y+ny))
        right.append((x-nx,y-ny))
    poly(d,left+right[::-1],ink)


def arc(d,x,y,rx,ry,start,end,thick,color):
    phase=[i/22 for i in range(23)]
    pts=[(x+rx*cos(start+(end-start)*q),y+ry*sin(start+(end-start)*q)) for q in phase]
    ribbon(d,pts,[max(.20,thick*sin(pi*q)**.68) for q in phase],color)


def slash(d,k):
    if k==0:
        spark(d,35,20,4,SUN)
        return
    tip=[0,-.94,-.52,.03,.61,1.08,1.27,1.35][k]
    sweep=[0,.5,1,1.55,2.02,1.66,1.11,.48][k]
    thick=[0,1.1,2.15,3.7,4.1,2.8,1.7,.7][k]
    a=tip-sweep
    arc(d,28,32,28,23,a,tip,thick+1,WOOD[0])
    arc(d,28,32,28,23,a,tip,thick,SUN[2])
    arc(d,28,32,29,24,a+.06,tip,max(.6,thick*.46),SUN[3])
    if 2<=k<=6:
        arc(d,28,32,21,18,a-.19,tip-.25,max(.5,thick*.29),LEAF[2])
        spark(d,28+28*cos(tip),32+23*sin(tip),[0,0,2,4,3,2,1][k],SUN)


def burst(d,k,pal,angles,sharp=False):
    u=k/7
    # A short asymmetric central stamp, followed by separated traveling chips.
    if k < 4:
        points=[]
        for i in range(16):
            a=i*pi/8+.12
            r=(13 if i%2==0 else 4)*(1-.18*k)*(1+.26*cos(a-.35))
            points.append((32+cos(a)*r,32+sin(a)*r))
        poly(d,points,pal[0])
        poly(d,[(32+(x-32)*.8,32+(y-32)*.8) for x,y in points],pal[2])
        spark(d,32,32,9-k,pal)
    for i,a in enumerate(angles):
        travel=5+(20+i%3*2)*(1-(1-u)**2)
        size=(5.7 if sharp else 4.5)*(1-u*.85)
        chip(d,32+cos(a)*travel,32+sin(a)*travel,size,1+size*.33,a,pal)


def impact(d,k):
    burst(d,k,SUN,[.25,.77,1.7,2.7,3.55,4.47,5.62])


def parry(d,k):
    u=k/7
    if k<5:
        arc(d,31,32,8+11*u,14+10*u,-1.46,1.46,2.2-u,ICE[0])
        arc(d,32,32,8+11*u,14+10*u,-1.46,1.46,1.2,ICE[2])
    for i,a in enumerate([-1.05,-.53,.55,1.02]):
        r=8+(i%2*5+15)*u
        chip(d,32+cos(a)*r,32+sin(a)*r,6*(1-u)+1,1.5,a,ICE)
    spark(d,36,32,10*(1-u)**2,ICE)


def flying_leaves(d,k,thorn=False):
    u=k/7
    for i,(dx,dy,l) in enumerate([(-24,-16,5),(-15,-27,6),(-4,-20,4),(9,-25,5),(22,-19,6),(25,-8,3)]):
        x=32+dx*(1-(1-u)**1.4);y=39+dy*sin(pi*u*.73)+u*u*7+(i%2)*2
        p=WOOD if thorn and i%2==0 else LEAF
        angle=i*.71+u*2
        if p==WOOD:
            chip(d,x,y,l*(1-.46*u),2-u,angle,p)
            continue
        length=l*(1-.35*u)
        width=max(1.1,2.8*abs(cos(i+u*4)))
        def leaf_point(a,b):
            return (x+a*length*cos(angle)-b*width*sin(angle),
                    y+a*length*sin(angle)+b*width*cos(angle))
        poly(d,[leaf_point(a,b) for a,b in [(-1,0),(-.45,-1),(.36,-.9),(1.1,-.23),(.54,.25),(.22,.9),(-.5,.8)]],p[0])
        poly(d,[leaf_point(a,b) for a,b in [(-.8,0),(-.34,-.7),(.48,-.5),(.88,-.15),(-.2,.34)]],p[2])
        d.point(tuple(round(v) for v in leaf_point(.18,-.25)),fill=p[3])
    if k<4:
        arc(d,30,35,13+k*2,4+k,2.9,6.05,1.5-k*.27,LEAF[3])


def relic(d,k):
    u=k/7
    for i in range(7):
        a=i*TAU/7-.36
        r=4+22*(1-(1-u)**1.5)
        x,y=32+cos(a)*r,32+sin(a)*r-4*sin(u*pi)
        chip(d,x,y,(4.5-i%2)*(1-.54*u),2.6-u,a+u*.8,VIOLET if i%2 else SUN)
    if k<4:
        spark(d,32,32,14-k*2,SUN)
    for i in range(4):
        a=i*pi/2+.25
        arc(d,32,34,8+21*u,5+11*u,a+.35*u,a+1.32-.8*u,max(.5,1.8-u),VIOLET[2])
    if k>=4:
        spark(d,19,20,4-abs(5-k),SUN)
        spark(d,48,26,3-abs(6-k),VIOLET)


def dust(d,k,pal=DUST):
    u=k/7
    for i,(dx,dy) in enumerate([(-18,-3),(-11,-10),(11,-8),(21,0)]):
        x=32+dx*(.2+.8*u);y=39+dy*u-6*sin(pi*u)
        r=max(1,round((4+i%2)*sin(pi*(k+.8)/8.8)))
        for ox,oy,h in [(-2,1,.6),(1,-1,1),(4,1,.57)]:
            xx,yy=round(x+ox),round(y+oy)
            rr=max(1,round(r*h))
            d.ellipse((xx-rr,yy-rr,xx+rr,yy+rr),fill=pal[1])
            if rr>1:d.ellipse((xx-rr,yy-rr,xx+rr-1,yy+rr-2),fill=pal[2])


def flame(d,k):
    u=k/7
    if k<6:
        x,y=32,41
        h=[8,18,25,21,14,8][k]
        outline=[(x-8,y),(x-10,y-7),(x-6,y-h*.8),(x-4,y-h*.5),(x+2,y-h),(x+4,y-h*.45),(x+8,y-h*.65),(x+9,y-3),(x+5,y+1)]
        poly(d,outline,SUN[1]);poly(d,[(x+(a-x)*.63,y+(b-y)*.79) for a,b in outline],SUN[2])
        spark(d,x,y-5,h*.28,SUN)
    for i in range(5):
        x=32+sin(i*4+u*2)*(4+i*2);y=39-(8+i*4)*u-4*(i%2)
        chip(d,x,y,3-u,1,-1.3,SUN)


def gust(d,k):
    u=k/7
    for i in range(3):
        phase=[j/18 for j in range(19)]
        pts=[(7+44*q+7*u,23+i*8+sin(q*TAU+u*2+i)*4) for q in phase]
        widths=[(.5+1.55*sin(u*pi))*sin(q*pi)**.8 for q in phase]
        ribbon(d,pts,widths,[ICE[1],ICE[3],ICE[2]][i])
    chip(d,16+32*u,35-7*sin(pi*u),4,2,.45+u,LEAF)


def chime(d,k):
    u=k/7
    for offset in (0,.34):
        p=u-offset
        if p<0:continue
        for i in range(4):
            a=i*pi/2+.06+p*.34
            arc(d,32,33,4+26*p,3+17*p,a,a+1.44-p*.25,1.75-p,ICE[0])
            arc(d,32,32,4+26*p,3+17*p,a,a+1.44-p*.25,1.3-p*.65,ICE[2 if offset else 3])
    spark(d,31,28,max(0,7-k*1.1),ICE)


def glints(d,k,pal):
    u=k/7
    for i,(dx,dy,lag) in enumerate([(-12,4,0),(10,-3,.27),(-2,-12,.11),(14,10,.4)]):
        v=(u-lag)/(1-lag)
        if 0<=v<=1:
            spark(d,32+dx+sin(v*pi)*2,33+dy-v*10,(5+i%2)*sin(pi*v)**.6,pal)


def heal(d,k):
    glints(d,k,MINT)
    x,y=32,38-k*2
    if 1<=k<=6:
        poly(d,[(x-4,y-4),(x-1,y-4),(x,y-2),(x+2,y-4),(x+4,y-3),(x+4,y),(x,y+4),(x-4,y)],MINT[0])
        poly(d,[(x-3,y-3),(x-1,y-2),(x,y-1),(x+2,y-3),(x+3,y-2),(x+3,y),(x,y+3),(x-3,y)],MINT[2])


def fall(d,k):
    dust(d,k,VIOLET)
    glints(d,k,SUN)


def ruby(d,k):
    burst(d,k,ROSE,[-2.64,-1.83,-.96,-.27,.53,1.59,2.2],True)


def wall(d,k):
    dust(d,k)
    u=k/7
    for i,a in enumerate([-2.73,-2.26,-1.56,-.98,-.4]):
        chip(d,32+cos(a)*(6+21*u),37+sin(a)*(6+20*u)+8*u*u,
             4*(1-.65*u),2.2-u,a+i*.4,ROSE if i%2 else DUST)


def spike(d,k):
    height=[5,16,31,32,27,19,10,3][k]
    for x,y,h,lean in [(22,42,.64,-5),(42,43,.78,5),(32,45,1,1)]:
        tip=(x+lean,y-h*height)
        poly(d,[(x-6,y-1),tip,(x+5,y-3),(x+1,y+1)],ROSE[0])
        poly(d,[(x-4,y-3),tip,(x+1,y-5)],ROSE[2])
        if k<6:chip(d,x+lean*.55,y-height*h*.58,2.5,.8,-1.4,ROSE)


def water(d,k):
    u=k/7
    for offset in (0,.35):
        t=u-offset
        if t<0:continue
        for a,b in [(.15,2.45),(3.45,5.75)]:
            arc(d,32,34,3+22*t,1+6*t,a,b,1.3-.7*t,ICE[1])
            arc(d,32,33,3+22*t,1+6*t,a,b,.8,ICE[2])
    if 1<=k<=4:spark(d,21+k,29,3-abs(3-k)*.6,ICE)


def seeds(d,k):
    u=k/7
    for i,(x,y) in enumerate([(15,37),(28,26),(35,40)]):
        dx=x+u*17;dy=y-6*sin(pi*u)+sin(k*.75+i)*2
        poly(d,[(dx,dy),(dx-3,dy-3),(dx-1,dy-3),(dx,dy-1),
                (dx+2,dy-4),(dx+3,dy-3)],'#f4edc9')
        d.line([(round(dx),round(dy)),(round(dx+2),round(dy+4))],fill='#9a9867')


rows=[slash,impact,parry,flying_leaves,lambda d,k:flying_leaves(d,k,True),relic,
      dust,flame,gust,chime,lambda d,k:glints(d,k,SUN),heal,
      lambda d,k:burst(d,k,ROSE,[.45,2.4,3.9,5.25]),fall,ruby,wall,spike,water,seeds]
atlas=Image.new('RGBA',(8*CELL,len(rows)*CELL))
for row,paint in enumerate(rows):
    for frame in range(8):
        cel=Image.new('RGBA',(CELL,CELL))
        paint(ImageDraw.Draw(cel),frame)
        atlas.paste(cel,(frame*CELL,row*CELL))
root=Path(__file__).resolve().parents[1]
atlas.save(root/'assets/worldtree-plush/effects.webp',lossless=True,method=6)
