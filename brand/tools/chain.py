import math
def samp_rr(x,y,w,h,r,n=400):
    r=min(r,w/2,h/2); pts=[]
    # perimeter param: corners centers
    cs=[(x+w-r,y+r,-90),(x+w-r,y+h-r,0),(x+r,y+h-r,90),(x+r,y+r,180)]
    for cx,cy,a0 in cs:
        for k in range(n//4+1):
            a=math.radians(a0+90*k/(n//4)); pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    pts.append(pts[0]); return pts
def samp_c(cx,cy,r,n=400):
    return [(cx+r*math.cos(2*math.pi*k/n),cy+r*math.sin(2*math.pi*k/n)) for k in range(n+1)]
def seg_x(p,q,r,s):
    d=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0])
    if abs(d)<1e-9: return None
    t=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/d
    u=((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/d
    if 0<=t<=1 and 0<=u<=1: return (p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]))
def inter(A,B):
    out=[]
    for i in range(len(A)-1):
        for j in range(len(B)-1):
            x=seg_x(A[i],A[i+1],B[j],B[j+1])
            if x and all(math.dist(x,o[:2])>4 for o in out):
                a1=math.atan2(A[i+1][1]-A[i][1],A[i+1][0]-A[i][0]); a2=math.atan2(B[j+1][1]-B[j][1],B[j+1][0]-B[j][0])
                out.append((x[0],x[1],abs(math.sin(a1-a2))))
    return out
class L:
    def __init__(s,kind,*a):
        s.kind=kind; s.a=a
        s.pts=samp_rr(*a) if kind=="rr" else samp_c(*a)
    def el(s,extra=""):
        if s.kind=="rr":
            x,y,w,h,r=s.a; return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{min(r,w/2,h/2)}"{extra}/>'
        cx,cy,r=s.a; return f'<circle cx="{cx}" cy="{cy}" r="{r}"{extra}/>'
def chain(links,sw=22,gap=9,colors=None,bg=None,uid="c",order=None,vb=256,extra="",extra_pts=()):
    colors=colors or ["#000"]*len(links)
    under={i:[] for i in range(len(links))}  # i -> list of (over_idx, point)
    for a in range(len(links)):
        for b in range(a+1,len(links)):
            pts=inter(links[a].pts,links[b].pts)
            pts.sort(key=lambda p:(p[1],p[0]))
            for k,p in enumerate(pts):
                o,u=(a,b) if k%2==0 else (b,a)
                if order and (a,b) in order: o,u=(b,a) if k%2==0 else (a,b)
                region=None
                if len(pts)==2:
                    q=pts[1-k][:2]; p2=p[:2]; mx,my=(p[0]+q[0])/2,(p[1]+q[1])/2
                    d=math.dist(p2,q); nx,ny=(p[0]-q[0])/d,(p[1]-q[1])/d; px,py=-ny,nx; B=1000
                    region=[(mx+px*B,my+py*B),(mx-px*B,my-py*B),(mx-px*B+nx*B,my-py*B+ny*B),(mx+px*B+nx*B,my+py*B+ny*B)]
                under[u].append((o,p,region))
    defs=[];body=[]
    xs=[p[0] for l in links for p in l.pts]+[p[0] for p in extra_pts]; ys=[p[1] for l in links for p in l.pts]+[p[1] for p in extra_pts]
    tx=vb/2-(min(xs)+max(xs))/2; ty=vb/2-(min(ys)+max(ys))/2
    R=sw*1.9
    for i,lk in enumerate(links):
        m=f"{uid}m{i}"
        def rad(p): return min(60,(sw/2+gap)/max(p[2],0.3)+sw/2+2)
        def shape(p,reg,cid):
            circ=f'<circle cx="{p[0]:.2f}" cy="{p[1]:.2f}" r="{rad(p):.1f}"/>'
            if not reg: return circ, ""
            return f'<polygon clip-path="url(#{cid}k)" points="{" ".join(f"{x:.2f},{y:.2f}" for x,y in reg)}"/>', f'<clipPath id="{cid}k">{circ}</clipPath>'
        cuts=""
        for j,(o,p,reg) in enumerate(under[i]):
            sh,inner=shape(p,reg,f"{m}c{j}"); cuts+=inner+f'<clipPath id="{m}c{j}">{sh}</clipPath>'
        holes="".join(links[o].el(f' fill="none" stroke="#000" stroke-width="{sw+2*gap}" clip-path="url(#{m}c{j})"') for j,(o,p,reg) in enumerate(under[i]))
        defs.append(cuts+f'<mask id="{m}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="{vb+100}" height="{vb+100}"><rect x="-50" y="-50" width="{vb+100}" height="{vb+100}" fill="#fff"/>{holes}</mask>')
        body.append(lk.el(f' fill="none" stroke="{colors[i]}" stroke-width="{sw}" mask="url(#{m})"'))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb} {vb}"><defs>{"".join(defs)}</defs>{bg or ""}<g transform="translate({tx:.2f} {ty:.2f})">{"".join(body)}{extra}</g></svg>'
