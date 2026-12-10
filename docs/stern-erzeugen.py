import math, sys
def star(base, out):
    # base: (r,g,b) der Grundfarbe. Licht kommt von oben links.
    S=768; c=S/2; R=300; r=128; cy=c+18
    pts=[]
    for i in range(10):
        a=-math.pi/2+i*math.pi/5
        rad=R if i%2==0 else r
        pts.append((c+rad*math.cos(a), cy+rad*math.sin(a)))
    light=(-0.6,-0.8)
    def shade(k):
        return tuple(max(0,min(255,int(v*k))) for v in base)
    polys=[]
    for i in range(0,10,2):
        tip=pts[i]; left=pts[i-1]; right=pts[(i+1)%10]
        for side in (left,right):
            mx=(tip[0]+side[0])/2-c; my=(tip[1]+side[1])/2-cy
            n=math.hypot(mx,my); d=(mx*light[0]+my*light[1])/n
            k=0.86+0.16*d
            col='#%02x%02x%02x'%shade(k)
            polys.append((col,[(c,cy),tip,side]))
    outline=' '.join(f'{x:.1f},{y:.1f}' for x,y in pts)
    body=''.join(f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x,y in p)}" fill="{col}" stroke="{col}" stroke-width="2" stroke-linejoin="round"/>' for col,p in polys)
    fold_col='#%02x%02x%02x'%shade(0.72)
    # Faltkante unten rechts wie bei einem gefalteten Papierstern
    fx1,fy1=pts[5]; fx2,fy2=pts[3]
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}">
<polygon points="{outline}" fill="#{'%02x%02x%02x'%shade(0.9)}" stroke="#{'%02x%02x%02x'%shade(0.9)}" stroke-width="56" stroke-linejoin="round"/>
{body}
<polyline points="{c-40:.1f},{cy+70:.1f} {fx2-30:.1f},{fy2+40:.1f}" fill="none" stroke="{fold_col}" stroke-width="5" stroke-linecap="round"/>
<polyline points="{c-40:.1f},{cy+70:.1f} {fx1+10:.1f},{fy1-30:.1f}" fill="none" stroke="{fold_col}" stroke-width="5" stroke-linecap="round"/>
</svg>'''
    open(out,'w').write(svg)
star((236,236,236), sys.argv[1]+'/sterndark.svg')
star((70,70,70), sys.argv[1]+'/sternlight.svg')
