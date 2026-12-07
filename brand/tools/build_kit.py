import os, json, re
from geom import *
from typeset import text, glyph_bounds
INK="#1c221f"; OR="#ff5a1f"; PAPER="#f7f4ee"; WHITE="#ffffff"
FONT="fonts/Geist.ttf"; WG=500
for d in ["symbol","lockup","icons"]: os.makedirs(f"kit/{d}",exist_ok=True)
def svg(vbw,vbh,body,title="SardIO logo"):
    body=re.sub(r"-?\d+\.\d{3,}",lambda m:f"{float(m.group()):.2f}".rstrip("0").rstrip("."),body)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vbw:.2f} {vbh:.2f}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n'
# ---------- geometry ----------
STD=dict(r=42,dx=15,sw=16,gap=6)          # primary
SMALL=dict(r=46,dx=14,sw=20,gap=6)        # small-size cut (<= 32 px): heavier links, wider gaps
def disc(p): return op(circle_path(128,128,112),io_links(**p),D)
DISC=d_of(disc(STD)); DISC_S=d_of(disc(SMALL))
LINKS=d_of(io_links(**STD)); LINKS_S=d_of(io_links(**SMALL))
CAP,RING=[d_of(b) for b in io_links(**STD,parts=True)]
# tight bbox of links (for links-only files)
lb=io_links(**STD).bounds
# ---------- symbol ----------
def sym(fill,d=DISC): return svg(256,256,f'<path fill="{fill}" d="{d}"/>')
files={}
files["symbol/sardio-symbol.svg"]=sym(OR)
files["symbol/sardio-symbol-ink.svg"]=sym(INK)
files["symbol/sardio-symbol-black.svg"]=sym("#000000")
files["symbol/sardio-symbol-white.svg"]=sym(WHITE)
files["symbol/sardio-symbol-small.svg"]=sym(OR,DISC_S)
files["symbol/sardio-symbol-small-ink.svg"]=sym(INK,DISC_S)
pad=10; x0,y0,x1,y1=lb[0]-pad,lb[1]-pad,lb[2]+pad,lb[3]+pad
def links_svg(body): return svg(x1-x0,y1-y0,f'<g transform="translate({-x0:.2f} {-y0:.2f})">{body}</g>')
files["symbol/sardio-links-ink.svg"]=links_svg(f'<path fill="{INK}" d="{LINKS}"/>')
files["symbol/sardio-links-orange.svg"]=links_svg(f'<path fill="{OR}" d="{LINKS}"/>')
files["symbol/sardio-links-white.svg"]=links_svg(f'<path fill="{WHITE}" d="{LINKS}"/>')
files["symbol/sardio-links-two-tone.svg"]=links_svg(f'<path fill="{INK}" d="{CAP}"/><path fill="{OR}" d="{RING}"/>')
# ---------- lockups ----------
SIZE=200
def horizontal(text_fill,disc_fill):
    d,adv,m=text(FONT,"sard",WG,SIZE,-0.01)
    xh=m["xh"]; dtop=-glyph_bounds(FONT,"d",WG,SIZE)[3]; ov=xh*0.025
    gap=SIZE*0.05; Dm=-dtop+ov; s=Dm/224; bx=adv+gap
    b=m["bounds"]; left=b[0]
    body=f'<path fill="{text_fill}" d="{d}"/><path fill="{disc_fill}" transform="translate({bx-16*s:.2f} {dtop-16*s:.2f}) scale({s:.5f})" d="{DISC}"/>'
    top=dtop; bot=max(b[3],ov); w=bx+Dm-left; h=bot-top
    return svg(w,h,f'<g transform="translate({-left:.2f} {-top:.2f})">{body}</g>'), (w,h)
def stacked(text_fill,disc_fill):
    d,adv,m=text(FONT,"sardio",WG,SIZE,-0.01); b=m["bounds"]
    tw=b[2]-b[0]; Dm=tw*0.62; s=Dm/224; gap=SIZE*0.28
    capt=-glyph_bounds(FONT,"d",WG,SIZE)[3]
    body=(f'<path fill="{disc_fill}" transform="translate({(tw-Dm)/2-16*s:.2f} {-16*s:.2f}) scale({s:.5f})" d="{DISC}"/>'
          f'<g transform="translate({-b[0]:.2f} {Dm+gap-capt:.2f})"><path fill="{text_fill}" d="{d}"/></g>')
    return svg(tw,Dm+gap-capt+b[3],body)
def wordmark(fill):
    d,adv,m=text(FONT,"sardio",WG,SIZE,-0.01); b=m["bounds"]
    return svg(b[2]-b[0],b[3]-b[1],f'<g transform="translate({-b[0]:.2f} {-b[1]:.2f})"><path fill="{fill}" d="{d}"/></g>')
files["lockup/sardio-horizontal.svg"],HSIZE=horizontal(INK,OR)
files["lockup/sardio-horizontal-reversed.svg"],_=horizontal(PAPER,OR)
files["lockup/sardio-horizontal-black.svg"],_=horizontal("#000000","#000000")
files["lockup/sardio-horizontal-white.svg"],_=horizontal(WHITE,WHITE)
files["lockup/sardio-horizontal-ink.svg"],_=horizontal(INK,INK)
files["lockup/sardio-stacked.svg"]=stacked(INK,OR)
files["lockup/sardio-stacked-reversed.svg"]=stacked(PAPER,OR)
files["lockup/sardio-wordmark.svg"]=wordmark(INK)
files["lockup/sardio-wordmark-white.svg"]=wordmark(WHITE)
# ---------- icons (sources) ----------
def tile(bg,fg,links_d,scale,rx=0):
    # links centred on a 512 tile
    bx0,by0,bx1,by1=lb; cx,cy=(bx0+bx1)/2,(by0+by1)/2; s=512*scale/max(bx1-bx0,by1-by0)
    return svg(512,512,f'<rect width="512" height="512" rx="{rx}" fill="{bg}"/><path fill="{fg}" transform="translate({256-cx*s:.2f} {256-cy*s:.2f}) scale({s:.4f})" d="{links_d}"/>')
files["icons/app-icon.svg"]=tile(OR,WHITE,LINKS_S,0.62)          # full-bleed; iOS/Android mask the corners
files["icons/app-icon-rounded.svg"]=tile(OR,WHITE,LINKS_S,0.62,rx=112)
files["icons/maskable.svg"]=tile(OR,WHITE,LINKS_S,0.48)            # inside the 80 % safe zone
files["icons/favicon.svg"]=sym(OR,DISC_S)
files["icons/social-avatar.svg"]=tile(OR,WHITE,LINKS,0.56)
for k,v in files.items(): open("kit/"+k,"w").write(v)
print(len(files),"files; horizontal aspect",round(HSIZE[0]/HSIZE[1],2))
