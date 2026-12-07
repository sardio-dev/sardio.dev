import os
os.makedirs("r1", exist_ok=True)
H = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'
S = {}
# A Boustrophedon S: lines of text written back and forth, ending in a full stop
S["a"] = H+'''<path d="M200 64H92A32 32 0 0 0 92 128H164A32 32 0 0 1 164 192H100" fill="none" stroke="#000" stroke-width="26"/>
<rect x="52" y="179" width="26" height="26" fill="#000"/></svg>'''
# B Signal Seen: Arabic س with teeth as signal pulses
S["b"] = H+'''<g transform="translate(6 -10)" fill="none" stroke="#000" stroke-width="22">
<path d="M214 92V140H120A42 42 0 0 1 36 140V104"/><path d="M182 104V140M150 104V140"/></g></svg>'''
# C Linked IO: chain-mail links (sard) — I capsule and O ring interlocked
S["c"] = H+'''<defs><clipPath id="t"><rect width="256" height="128"/></clipPath><clipPath id="b"><rect y="128" width="256" height="128"/></clipPath></defs>
<g transform="translate(-12 0)" fill="none">
<rect x="72" y="50" width="52" height="156" rx="26" stroke="#000" stroke-width="22"/>
<circle cx="160" cy="128" r="52" stroke="#fff" stroke-width="40" clip-path="url(#t)"/>
<circle cx="160" cy="128" r="52" stroke="#000" stroke-width="22"/>
<rect x="72" y="50" width="52" height="156" rx="26" stroke="#fff" stroke-width="40" clip-path="url(#b)"/>
<rect x="72" y="50" width="52" height="156" rx="26" stroke="#000" stroke-width="22" clip-path="url(#b)"/></g></svg>'''
# D Pixel S
cells = [".###","#...",".##.","...#","###."]
r=[]
for j,row in enumerate(cells):
  for i,c in enumerate(row):
    if c=="#": r.append(f'<rect x="{52+i*40}" y="{32+j*40}" width="32" height="32" rx="7"/>')
S["d"] = H+'<g fill="#000">'+"".join(r)+'</g></svg>'
# E Paragraph → output: lines of text resolve into a ring
S["e"] = H+'''<g stroke="#000" stroke-width="24" stroke-linecap="round" fill="none">
<path d="M60 72H196M60 128H156M60 184H100"/><circle cx="160" cy="184" r="22"/></g></svg>'''
# F Slotted tile: S cut as negative space from a solid block
S["f"] = H+'''<path fill="#000" fill-rule="evenodd" d="M72 32H184A40 40 0 0 1 224 72V184A40 40 0 0 1 184 224H72A40 40 0 0 1 32 184V72A40 40 0 0 1 72 32Z
M96 86H236V112H96A13 13 0 0 1 96 86Z M20 144H160A13 13 0 0 1 160 170H20Z"/></svg>'''
# H d = I + O : last letter of sard built from I and O
S["h"] = H+'''<g fill="none" stroke="#000" stroke-width="26"><circle cx="108" cy="156" r="46"/>
<path d="M178 40V216" stroke-linecap="round"/></g></svg>'''
# J Square Kufic سرد
cells = [(c,4) for c in range(0,3)]+[(2,2),(2,3)]+[(c,4) for c in range(4,11)]+[(10,2),(10,3),(8,2),(8,3),(6,2),(6,3),(4,5),(4,6),(3,6)]
u=20; ox=18; oy=78
S["j"] = H+'<g fill="#000">'+"".join(f'<rect x="{ox+c*u}" y="{oy+(r-2)*u}" width="{u+.5}" height="{u+.5}"/>' for c,r in cells)+'</g></svg>'
# K Open rings S: two linked open rings forming an S (chain + flow)
S["k"] = H+'''<g fill="none" stroke="#000" stroke-width="24">
<path d="M164 92A40 40 0 1 0 128 128A40 40 0 1 1 92 164"/></g></svg>'''
# G wordmark: monoline sardio, i-dot as square cursor
W = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 256">'
g = '''<g fill="none" stroke="#000" stroke-width="20" stroke-linecap="round">
<path d="M84 104A22 18 0 1 0 62 128A22 18 0 1 1 40 152"/>
<circle cx="140" cy="128" r="34"/><path d="M174 94V162"/>
<path d="M216 162V128A34 34 0 0 1 250 94"/>
<circle cx="310" cy="128" r="34"/><path d="M344 60V162"/>
<path d="M392 94V162"/><circle cx="460" cy="128" r="34"/></g>
<rect x="382" y="54" width="20" height="20" fill="#000"/></svg>'''
S["g"] = W+g
for k,v in S.items(): open(f"r1/{k}.svg","w").write(v)
# lockups (exploration: live text, flagged)
for k in "abcdefhjk":
  body = S[k].split(">",1)[1].rsplit("</svg>",1)[0]
  open(f"r1/{k}-lockup.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 256">'+body+
   '<text x="290" y="168" font-family="Helvetica Neue, Helvetica, Arial" font-weight="500" font-size="120" letter-spacing="-3" fill="#000">sardio</text></svg>')
