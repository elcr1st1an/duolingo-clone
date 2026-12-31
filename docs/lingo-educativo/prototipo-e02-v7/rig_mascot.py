from pathlib import Path
import re,json
R=Path(__file__).resolve().parent
P=R/'prototipo'; A=P/'assets'/'mascot'
old=(P/'js/mascot.js').read_text()
moods=json.loads(old.split('window.mascotMoods=')[1].strip().rstrip(';'))
# elbow and hand points for each side in the same 160px design grid.
# The wave hands are visibly outside the helmet, instead of hidden behind it.
poses={
 'neutral':((40,116,37,132),(120,116,123,132)),
 'welcome':((40,113,36,128),(135,111,145,79)),
 'explain':((40,116,37,131),(130,112,141,101)),
 'thinking':((40,116,42,130),(129,114,109,89)),
 'correct':((32,111,20,87),(130,111,140,86)),
 'encourage':((38,112,27,117),(123,113,134,117)),
 'practice':((40,116,36,131),(126,113,130,124)),
 'celebrate':((33,110,18,82),(127,110,144,78)),
 'achievement':((33,110,20,87),(127,110,140,84)),
 'loading':((40,116,37,132),(120,116,123,132)),
 'surprise':((36,109,25,85),(127,108,139,85)),
 'rest':((40,116,37,132),(133,112,143,89)),
}
def group(cls,items,style=''):return '<g class="'+cls+'"'+(f' style="{style}"' if style else '')+'>'+''.join(items)+'</g>'
def line(ax,ay,bx,by,w,c):return f'<path d="M{ax} {ay} Q{(ax+bx)/2:.1f} {((ay+by)/2)+1.8:.1f} {bx} {by}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
def arm(side,p,props=''):
 sx=53 if side=='left' else 107; sy=105; ex,ey,hx,hy=p
 upper=[line(sx,sy,ex,ey,12,'#9AABAF'),line(sx,sy,ex,ey,8,'#DCE4E5')]
 fore=[line(ex,ey,hx,hy,11,'#9AABAF'),line(ex,ey,hx,hy,7,'#E6EDED'),group('rig-hand-'+side,[f'<circle cx="{hx}" cy="{hy+1}" r="7.6" fill="#1899D6"/><circle cx="{hx}" cy="{hy}" r="6.7" fill="#1CB0F6"/><circle cx="{hx-2}" cy="{hy-2}" r="2.0" fill="#91E1FF" opacity=".85"/>'],f'--hx:{hx}px;--hy:{hy}px;'),props]
 joint=f'<circle cx="{ex}" cy="{ey}" r="4.5" fill="#A8B9BD"/><circle cx="{ex}" cy="{ey}" r="2.4" fill="#F3F7F7"/>'
 return group('rig-arm-'+side,[*upper,group('rig-fore-'+side,fore,f'--ex:{ex}px;--ey:{ey}px;'),joint])
def rig(s,m):
 if m=='logo':return s
 v=re.findall(r'<(?:ellipse|path|circle|rect)\b[^>]*/>',s)
 assert len(v)>=37 and 'cx="80" cy="148"' in v[0] and 'M80 18v17' in v[21]
 eyes=1 if v[35].startswith('<path') else (3 if m=='loading' else 2)
 eyeend=35+eyes
 if m=='loading':
  face=''.join(group('rig-dot rig-dot-'+str(i+1),[x]) for i,x in enumerate(v[35:eyeend])); mouth=''; props=v[eyeend:]
 else:
  eye_parts=v[35:eyeend]
  if eyes==1:
   value=eye_parts[0];d=re.search(r'd="([^"]+)"',value).group(1); paths=re.findall(r'M[^M]+',d)
   eye_parts=[value.replace('d="'+d+'"','d="'+x+'"') for x in paths] if len(paths)==2 else eye_parts
  face=group('rig-eyes',[group('rig-eye-left',eye_parts[:1]),group('rig-eye-right',eye_parts[1:])]);mouth=group('rig-mouth',[v[eyeend]]);props=v[eyeend+1:]
 lp,rp=poses[m]; held=''
 if m in ('explain','practice','encourage') and props:
  if m=='explain': held='<g class="rig-held" transform="translate(8 5)">'+''.join(props)+'</g>'
  elif m=='encourage': held='<g class="rig-held" transform="translate(7 -10)">'+''.join(props).replace('#1CB0F6','#CE82FF')+'</g>'
  else: held=group('rig-held',props)
  props=[]
 armL=arm('left',lp);armR=arm('right',rp,held)
 stripe=v[20]
 leftstripe=stripe.replace('M50 138h23M87 138h23','M50 138h23');rightstripe=stripe.replace('M50 138h23M87 138h23','M87 138h23')
 feet=group('rig-feet',[group('rig-foot-left',[v[16],v[18],leftstripe]),group('rig-foot-right',[v[17],v[19],rightstripe])])
 chest=group('rig-chest',[*v[9:14],group('rig-chest-light',v[14:16])])
 antenna=group('rig-antenna',[v[21],group('rig-antenna-light',v[22:24])])
 helmet=group('rig-head',[antenna,*v[24:35],face,mouth])
 effects=group('rig-effects',[group('rig-fx-'+str(i+1),[x]) for i,x in enumerate(props)]) if props else ''
 # Larger padded viewport for lifted arms, not a change to the approved shapes.
 start=s.split('>',1)[0].replace('viewBox="0 0 160 160"','viewBox="-14 -24 188 195"')+'>'
 body=[armL,feet,chest,helmet,armR] if m in ('thinking','explain') else [armL,armR,feet,chest,helmet]
 return start+group('rig-shadow',[v[0]])+group('rig-body',body)+effects+'</svg>'
art={}
for m in [*moods,'logo']:
 f=A/(m+'.svg');art[m]=rig(f.read_text(),m);f.write_text(art[m])
(P/'js'/'mascot.js').write_text('window.mascotArt='+json.dumps(art,ensure_ascii=False,separators=(',',':'))+';\nwindow.mascotMoods='+json.dumps(moods,ensure_ascii=False)+';\n')
