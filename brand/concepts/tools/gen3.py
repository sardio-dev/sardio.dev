def rr(x,y,w,h,r):
    r=min(r,w/2,h/2)
    return (f"M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}"
            f"H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z")
def circ(cx,cy,r): return f"M{cx-r} {cy}A{r} {r} 0 1 0 {cx+r} {cy}A{r} {r} 0 1 0 {cx-r} {cy}Z"
H='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'
def svg(d,extra=""): return H+f'<path fill="#000" fill-rule="evenodd" d="{d}"/>{extra}</svg>'
T=rr(32,32,192,192,44)
I=(62,86,26,84); O=(152,128,42)      # balanced: I height = O diameter
V={}
V["b1"]=svg(T+rr(*I,0)+circ(*O))                                  # original, balanced
V["b2"]=svg(T+rr(*I,13)+circ(*O))                                 # soft: capsule I
V["b3"]=svg(rr(32,32,192,192,72)+rr(*I,13)+circ(*O))              # squircle-ish tile
V["b4"]=svg(circ(128,128,100)+rr(66,88,24,80,12)+circ(150,128,40))# disc tile
V["b5"]=svg(T+rr(*I,0)+circ(*O)+circ(152,128,18))                 # ring O (inner disc stays)
V["b6"]=svg(T+rr(*I,0)+rr(110,86,84,84,30))                       # square O: grid system
V["b7"]=svg(T+rr(66,104,26,66,0)+rr(66,72,26,22,0)+circ(150,137,33))   # lowercase io, square i-dot
V["b8"]=H+f'<path fill="#000" fill-rule="evenodd" d="{rr(32,32,192,192,44)}{rr(48,48,160,160,30)}"/><path fill="#000" d="{rr(74,94,22,68,0)}{circ(148,128,34)}"/></svg>'  # outline frame, solid IO
V["b9"]=svg(T+circ(112,138,40)+rr(160,66,26,112,0))               # d tile: O + I = d
for k,v in V.items(): open(f"r3/{k}.svg","w").write(v)
