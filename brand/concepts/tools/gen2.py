H='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'
S={}
# K Shifted circle: one circle, halves slid apart -> abstract S / ordered offset
S["k"]=H+'''<g fill="#000"><path transform="translate(14 0)" d="M32 120A96 96 0 0 1 224 120Z"/>
<path transform="translate(-14 0)" d="M32 136A96 96 0 0 0 224 136Z"/></g></svg>'''
# M Prompt: lowercase s + cursor
S["m"]=H+'''<g transform="translate(-12 0)"><path d="M150 86C140 70 124 66 112 66C92 66 76 78 76 96C76 132 152 118 152 158C152 178 134 190 114 190C98 190 82 182 74 168" fill="none" stroke="#000" stroke-width="24" stroke-linecap="round"/>
<rect x="174" y="170" width="44" height="22" fill="#000"/></g></svg>'''
# O Quiet IO: solid capsule + solid disc
S["o"]=H+'''<g fill="#000" transform="translate(-12 0)"><rect x="52" y="68" width="40" height="120" rx="20"/><circle cx="168" cy="128" r="60"/></g></svg>'''
# P Chain: two interlocked links (sard = linking chain-mail)
L1='<rect x="44" y="52" width="120" height="84" rx="42"/>'
L2='<rect x="92" y="120" width="120" height="84" rx="42"/>'
S["p"]=H+f'''<defs><clipPath id="l"><rect width="128" height="256"/></clipPath><clipPath id="r"><rect x="128" width="128" height="256"/></clipPath></defs>
<g fill="none" stroke-width="22">
<g stroke="#000">{L1}</g>
<g stroke="#fff" stroke-width="38" clip-path="url(#l)">{L2}</g><g stroke="#000">{L2}</g>
<g stroke="#fff" stroke-width="38" clip-path="url(#r)">{L1}</g><g stroke="#000" clip-path="url(#r)">{L1}</g></g></svg>'''
# R IO tile: I and O cut from a block (app-icon first)
S["r"]=H+'''<path fill="#000" fill-rule="evenodd" d="M76 32H180A44 44 0 0 1 224 76V180A44 44 0 0 1 180 224H76A44 44 0 0 1 32 180V76A44 44 0 0 1 76 32Z
M78 82H102A0 0 0 0 1 102 82V174H78Z M196 128A38 38 0 1 0 120 128A38 38 0 1 0 196 128Z"/></svg>'''
# S Stitched S: sard also = stitching; S sewn in dashes
S["s"]=H+'''<path d="M168 84A42 42 0 1 0 128 128A42 42 0 1 1 88 172" fill="none" stroke="#000" stroke-width="24" stroke-linecap="round" stroke-dasharray="1 38"/></svg>'''
# W I -> O path: an S that starts as an input bar and ends in an output ring
S["w"]=H+'''<g fill="none" stroke="#000" stroke-width="22"><path d="M196 46V94" stroke-linecap="round"/>
<path d="M196 70H112A34 34 0 0 0 112 138H144A34 34 0 0 1 144 206H108"/><circle cx="82" cy="206" r="24"/></g></svg>'''
for k,v in S.items():
  open(f"r2/{k}.svg","w").write(v)
  body=v.split(">",1)[1].rsplit("</svg>",1)[0]
  open(f"r2/{k}-lockup.svg","w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 256">'+body+
   '<text x="290" y="168" font-family="Helvetica Neue, Helvetica, Arial" font-weight="500" font-size="120" letter-spacing="-3" fill="#000">sardio</text></svg>')
# U caps wordmark, I and O as pure bar + circle
open("r2/u.svg","w").write('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 256"><g fill="none" stroke="#000" stroke-width="18" stroke-linejoin="miter">
<path d="M84 94C76 82 64 78 52 78C34 78 22 88 22 104C22 136 86 120 86 152C86 168 72 178 54 178C40 178 28 172 20 160" stroke-linecap="butt"/>
<path d="M106 178L144 78L182 178M120 142H168"/>
<path d="M208 178V78H236A30 30 0 0 1 236 138H208M232 138L264 178"/>
<path d="M290 78V178H312A50 50 0 0 0 312 78Z"/>
<path d="M390 78V178"/><circle cx="470" cy="128" r="50"/></g></svg>''')
