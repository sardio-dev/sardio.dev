exec(open("gen3.py").read().split("H='")[0])  # rr, circ
H='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'
def svg(d,extra="",c="#000"): return H+f'<path fill="{c}" fill-rule="evenodd" d="{d}"/>{extra}</svg>'
T=rr(32,32,192,192,44)
V={}
# 1 rebalanced: ring width = I width (26)
V["e1"]=svg(T+rr(62,86,26,84,0)+circ(152,128,42)+circ(152,128,16))
# 2 soft I
V["e2"]=svg(T+rr(62,86,26,84,13)+circ(152,128,42)+circ(152,128,16))
# 3 module: 24-unit — I 24x72, ring cut 24, dot d=24
V["e3"]=svg(T+rr(72,92,24,72,0)+circ(156,128,36)+circ(156,128,12))
# 4 offset dot: dot leans toward the I (input arriving)
V["e4"]=svg(T+rr(62,86,26,84,0)+circ(152,128,42)+circ(140,128,16))
# 5 square dot: a cursor inside the O
V["e5"]=H+f'<path fill="#000" fill-rule="evenodd" d="{T}{rr(62,86,26,84,0)}{circ(152,128,42)}"/><rect x="139" y="115" width="26" height="26" fill="#000"/></svg>'
# 6 accent dot (colour idea): dot in brand orange
V["e6"]=H+f'<path fill="#000" fill-rule="evenodd" d="{T}{rr(62,86,26,84,0)}{circ(152,128,42)}"/><circle cx="152" cy="128" r="16" fill="#ff5a1f"/></svg>'
# 7 squircle tile
V["e7"]=svg(rr(32,32,192,192,72)+rr(62,86,26,84,0)+circ(152,128,42)+circ(152,128,16))
# 8 disc tile
V["e8"]=svg(circ(128,128,100)+rr(66,88,24,80,0)+circ(150,128,40)+circ(150,128,15))
# 9 lowercase: i with square dot + ring o
V["e9"]=svg(T+rr(64,106,26,64,0)+rr(64,74,26,22,0)+circ(152,138,34)+circ(152,138,12))
for k,v in V.items():
    open(f"r4/{k}.svg","w").write(v)
    o = v.replace('fill="#000"','fill="#ff5a1f"') if k!="e6" else v.replace('fill="#000"','fill="#ff5a1f"').replace('r="16" fill="#ff5a1f"','r="16" fill="#1c221f"')
    open(f"r4/{k}-o.svg","w").write(o)
