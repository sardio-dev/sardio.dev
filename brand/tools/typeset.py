import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
_cache={}
def load(fontfile,wght):
    key=(fontfile,wght)
    if key in _cache: return _cache[key]
    f=TTFont(fontfile); axes={a.tag if hasattr(a,'tag') else a.axisTag:a for a in f['fvar'].axes}
    loc={"wght":wght}
    if "opsz" in axes: loc["opsz"]=axes["opsz"].maxValue
    inst=instancer.instantiateVariableFont(f,loc)
    blob=hb.Blob.from_file_path(fontfile); face=hb.Face(blob); font=hb.Font(face); font.set_variations(loc)
    _cache[key]=(inst,font,loc); return _cache[key]
def text(fontfile,s,wght=500,size=200,track=0.0,x=0,y=0):
    """returns svg path d (y-down, baseline at y), advance width, metrics"""
    inst,font,loc=load(fontfile,wght)
    upm=inst['head'].unitsPerEm; sc=size/upm
    buf=hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(font,buf,{"kern":True,"liga":False})
    order=inst.getGlyphOrder(); gs=inst.getGlyphSet()
    pen=SVGPathPen(gs); cx=0; bp=BoundsPen(gs)
    for info,pos in zip(buf.glyph_infos,buf.glyph_positions):
        g=order[info.codepoint]
        tf=(sc,0,0,-sc,x+(cx+pos.x_offset)*sc,y-pos.y_offset*sc)
        gs[g].draw(TransformPen(pen,tf)); gs[g].draw(TransformPen(bp,tf))
        cx+=pos.x_advance+track*upm
    cx-=track*upm
    os2=inst['OS/2']
    return pen.getCommands(), cx*sc, dict(xh=os2.sxHeight*sc, cap=os2.sCapHeight*sc, bounds=bp.bounds, sc=sc, upm=upm)
def glyph_bounds(fontfile,ch,wght=500,size=200):
    inst,font,loc=load(fontfile,wght); gs=inst.getGlyphSet(); sc=size/inst['head'].unitsPerEm
    g=inst.getBestCmap()[ord(ch)]; bp=BoundsPen(gs); gs[g].draw(bp); b=bp.bounds
    return tuple(v*sc for v in b)
