from chain import *
D="#1c221f"; O="#ff5a1f"
V={}
def both(k,links,**kw):
    V[k]=(chain(links,uid=k+"a",**kw), chain(links,uid=k+"b",colors=[D,O,D,O][:len(links)],**kw))
both("c1",[L("rr",36,48,128,88,44),L("rr",92,96,128,88,44)])                    # refined original
both("c2",[L("rr",30,92,124,72,36),L("rr",102,92,124,72,36)])                    # horizontal
both("c3",[L("rr",92,30,72,124,36),L("rr",92,102,72,124,36)])                    # vertical hanging
both("c4",[L("rr",52,50,50,156,25),L("c",150,128,56)])                           # I + O links
both("c5",[L("rr",92,48,128,88,44),L("rr",36,96,128,88,44)])                    # S-direction
both("c6",[L("rr",14,100,100,56,28),L("rr",78,100,100,56,28),L("rr",142,100,100,56,28)],sw=16,gap=6)  # three-link chain
both("c7",[L("c",96,96,48),L("c",160,96,48),L("c",96,160,48),L("c",160,160,48)],sw=16,gap=7)   # chain-mail 2x2
both("c8",[L("c",104,128,54),L("rr",126,74,108,108,30)])                         # round link + square link
# c9: white links cut into a tile
from chain import chain as ch
tile=lambda c:f'<rect x="20" y="20" width="216" height="216" rx="52" fill="{c}"/>'
lk=[L("rr",56,60,104,76,38),L("rr",96,104,104,76,38)]
V["c9"]=(ch(lk,sw=18,gap=8,colors=["#fff","#fff"],bg=tile("#000"),uid="c9a"), ch(lk,sw=18,gap=8,colors=["#fff","#fff"],bg=tile(O),uid="c9b"))
for k,(a,b) in V.items():
    open(f"r5/{k}.svg","w").write(a); open(f"r5/{k}-o.svg","w").write(b)
