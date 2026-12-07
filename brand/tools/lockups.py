from geom import *
from typeset import text, glyph_bounds
INK="#1c221f"; OR="#ff5a1f"; PAPER="#f7f4ee"
FONTS={"Geist":"fonts/Geist.ttf","Inter":"fonts/Inter.ttf","Manrope":"fonts/Manrope.ttf","Space Grotesk":"fonts/SpaceGrotesk.ttf","Sora":"fonts/Sora.ttf","DM Sans":"fonts/DMSans.ttf"}
DISC,LINKS=disc_logo()
DISC_D=d_of(DISC)
def disc_at(x,ytop,D):   # place 256-box disc (R=112) so that disc diameter = D
    s=D/224; return f'<path fill="{OR}" transform="translate({x-16*s:.2f} {ytop-16*s:.2f}) scale({s:.4f})" d="{DISC_D}"/>'
def lockup(font,mode,wght=500,size=200,ink=INK,track=-0.01):
    d,adv,m=text(FONTS[font],"sard",wght,size,track)
    xh=m["xh"]; dtop=-glyph_bounds(FONTS[font],"d",wght,size)[3]
    ov=xh*0.025; gap=size*0.05
    body=f'<path fill="{ink}" d="{d}"/>'
    if mode=="x":        # disc ~ x-height
        D=xh*1.18; body+=disc_at(adv+gap,-(D-ov),D)
    elif mode=="asc":    # disc = ascender (top of d) height
        D=-dtop+ov; body+=disc_at(adv+gap,dtop,D)
    w=adv+gap+D
    return body,w,dtop
def svg_row(items,H=260,pad=40,bg="#fff"):
    pass
