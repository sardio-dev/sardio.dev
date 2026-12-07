import math, pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from chain import inter, samp_rr, samp_c
K=0.5522847498
def P(): return pathops.Path()
def rr_path(x,y,w,h,r):
    p=P(); pen=p.getPen(); r=min(r,w/2,h/2); k=K*r
    pen.moveTo((x+r,y)); pen.lineTo((x+w-r,y)); pen.curveTo((x+w-r+k,y),(x+w,y+r-k),(x+w,y+r))
    pen.lineTo((x+w,y+h-r)); pen.curveTo((x+w,y+h-r+k),(x+w-r+k,y+h),(x+w-r,y+h))
    pen.lineTo((x+r,y+h)); pen.curveTo((x+r-k,y+h),(x,y+h-r+k),(x,y+h-r))
    pen.lineTo((x,y+r)); pen.curveTo((x,y+r-k),(x+r-k,y),(x+r,y)); pen.closePath(); return p
def circle_path(cx,cy,r): return rr_path(cx-r,cy-r,2*r,2*r,r)
def poly_path(pts):
    p=P(); pen=p.getPen(); pen.moveTo(pts[0]); [pen.lineTo(q) for q in pts[1:]]; pen.closePath(); return p
def band(path,w):
    q=P(); q.addPath(path) if hasattr(q,"addPath") else None
    q=pathops.Path(path); q.stroke(w, pathops.LineCap.BUTT_CAP, pathops.LineJoin.ROUND_JOIN, 4); return q
def op(a,b,o): return pathops.op(a,b,o)
U,D,I=pathops.PathOp.UNION,pathops.PathOp.DIFFERENCE,pathops.PathOp.INTERSECTION
def interlock(links,sw,gap,parts=False):
    """links: list of (kind,args). returns pathops path of interlocked bands"""
    paths=[rr_path(*a) if k=="rr" else circle_path(*a) for k,a in links]
    pts=[samp_rr(*a) if k=="rr" else samp_c(*a) for k,a in links]
    bands=[band(p,sw) for p in paths]; halos=[band(p,sw+2*gap) for p in paths]
    for a in range(len(links)):
        for b in range(a+1,len(links)):
            xs=sorted(inter(pts[a],pts[b]),key=lambda p:(p[1],p[0]))
            for k,p in enumerate(xs):
                o,u=(a,b) if k%2==0 else (b,a)
                rad=400 if len(xs)==2 else min(60,(sw/2+gap)/max(p[2],0.3)+sw/2+2)
                reg=circle_path(p[0],p[1],rad)
                if len(xs)==2:
                    q=xs[1-k]; mx,my=(p[0]+q[0])/2,(p[1]+q[1])/2; d=math.dist(p[:2],q[:2])
                    nx,ny=(p[0]-q[0])/d,(p[1]-q[1])/d; px,py=-ny,nx; B=1000
                    reg=op(reg,poly_path([(mx+px*B,my+py*B),(mx-px*B,my-py*B),(mx-px*B+nx*B,my-py*B+ny*B),(mx+px*B+nx*B,my+py*B+ny*B)]),I)
                bands[u]=op(bands[u],op(halos[o],reg,I),D)
    if parts: return bands
    out=bands[0]
    for bd in bands[1:]: out=op(out,bd,U)
    return out
def io_links(r,dx,sw,gap,cx=128,cy=128,parts=False):
    W=r+sw+gap-dx; Hh=2*r+2*(sw+gap)
    links=[("rr",(cx-dx-W,cy-Hh/2,W,Hh,W/2)),("c",(cx,cy,r))]
    # centre bbox on (cx,cy)
    x0=cx-dx-W-sw/2; x1=cx+r+sw/2; shift=cx-(x0+x1)/2
    links=[("rr",(a[0]+shift,)+a[1:]) if k=="rr" else ("c",(a[0]+shift,)+a[1:]) for k,a in links]
    return interlock(links,sw,gap,parts)
def d_of(path,tf=None):
    pen=SVGPathPen(None)
    path.draw(TransformPen(pen,tf) if tf else pen); return pen.getCommands()
def disc_logo(R=112,r=42,dx=15,sw=16,gap=6):
    return op(circle_path(128,128,R),io_links(r,dx,sw,gap),D), io_links(r,dx,sw,gap)
