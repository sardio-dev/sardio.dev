from chain import *
D="#1c221f"; O="#ff5a1f"
def io(r=60,dx=22,sw=20,gap=8,side="L",oshape="c",irx=None,cy=128,cx=128):
    W=r+sw+gap-dx; Hh=2*r+2*(sw+gap)
    xl = cx-dx-W if side=="L" else cx+dx
    cap=L("rr",xl,cy-Hh/2,W,Hh,W/2 if irx is None else irx)
    ring=L("c",cx,cy,r) if oshape=="c" else L("rr",cx-r,cy-r,2*r,2*r,r*0.5)
    return [cap,ring]
V={}
def both(k,links,extra=lambda c:"",xp=(),bgs=(None,None),cols=(None,None),**kw):
    V[k]=tuple(chain(links,uid=k+t,colors=cols[n] or (["#000"]*2 if n==0 else [D,O]),bg=bgs[n],extra=extra("#000" if n==0 else D),extra_pts=xp,**kw) for n,t in enumerate("ab"))
both("e1",io(),sw=20,gap=8)                                   # refined
both("e2",io(r=54,dx=18,sw=30,gap=9),sw=30,gap=9)             # bold
both("e3",io(r=62,dx=24,sw=12,gap=6),sw=12,gap=6)             # light
both("e4",io(side="R",cy=128),sw=20,gap=8)                    # d-link (O left, I right)
both("e5",io(oshape="sq",r=56),sw=20,gap=8)                   # square O
lk=io(r=50,dx=18,sw=18,gap=7,cy=150)
both("e6",lk,sw=18,gap=7,extra=lambda c:f'<circle cx="{lk[0].a[0]+lk[0].a[2]/2:.1f}" cy="44" r="15" fill="{c}"/>',xp=((100,29),))   # lowercase io
both("e7",io(irx=14),sw=20,gap=8)                             # square-cornered I
tile=lambda c:f'<rect x="20" y="20" width="216" height="216" rx="52" fill="{c}"/>'
disc=lambda c:f'<circle cx="128" cy="128" r="112" fill="{c}"/>'
inner=io(r=42,dx=15,sw=16,gap=6)
both("e8",inner,sw=16,gap=6,bgs=(tile("#000"),tile(O)),cols=(["#fff"]*2,["#fff"]*2))
both("e9",inner,sw=16,gap=6,bgs=(disc("#000"),disc(O)),cols=(["#fff"]*2,["#fff"]*2))
for k,(a,b) in V.items():
    open(f"r6/{k}.svg","w").write(a); open(f"r6/{k}-o.svg","w").write(b)
