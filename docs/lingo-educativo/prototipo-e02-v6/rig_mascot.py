from pathlib import Path
import re,json
R=Path(__file__).resolve().parent
P=R/'prototipo'; A=P/'assets'/'mascot'
old=(P/'js/mascot.js').read_text()
moods=json.loads(old.split('window.mascotMoods=')[1].strip().rstrip(';'))
def group(cls,items):return '<g class="'+cls+'">'+''.join(items)+'</g>'
def rig(s,m):
 if m=='logo':return s # stable mark, no motion
 v=re.findall(r'<(?:ellipse|path|circle|rect)\b[^>]*/>',s)
 # All states share V5 geometry. Separate joints without changing the drawings or palette.
 assert len(v)>=37 and 'cx="80" cy="148"' in v[0] and 'M80 18v17' in v[21]
 eyes=1 if v[35].startswith('<path') else (3 if m=='loading' else 2)
 eyeend=35+eyes
 if m=='loading':
  face=''.join(group('rig-dot rig-dot-'+str(i+1),[x]) for i,x in enumerate(v[35:eyeend]))
  mouth=''; props=v[eyeend:]
 else:
  face=group('rig-eyes',v[35:eyeend]);mouth=group('rig-mouth',[v[eyeend]]);props=v[eyeend+1:]
 armL=group('rig-arm-left',[v[i] for i in [1,3,5,6]])
 armR=group('rig-arm-right',[v[i] for i in [2,4,7,8]])
 feet=group('rig-feet',v[16:21]);chest=group('rig-chest',v[9:16])
 antenna=group('rig-antenna',v[21:24])
 head=group('rig-head',[antenna,*v[24:35],face,mouth])
 # Props that are held move with the corresponding arm; decorative feedback stays separate.
 if m in ('explain','practice','encourage') and props:
  armR=armR.replace('</g>',group('rig-held',props)+'</g>'); props=[]
 effects=group('rig-effects',props) if props else ''
 # A little extra viewport prevents clipping raised hands and energetic jumps.
 start=s.split('>',1)[0].replace('viewBox="0 0 160 160"','viewBox="-7 -17 174 184"')+'>'
 return start+group('rig-shadow',[v[0]])+group('rig-body',[armL,armR,feet,chest,head])+effects+'</svg>'
art={}
for m in [*moods,'logo']:
 f=A/(m+'.svg');art[m]=rig(f.read_text(),m);f.write_text(art[m])
(P/'js'/'mascot.js').write_text('window.mascotArt='+json.dumps(art,ensure_ascii=False,separators=(',',':'))+';\nwindow.mascotMoods='+json.dumps(moods,ensure_ascii=False)+';\n')
# Gear with full, rounded cog teeth, bevel and a central metal inset. Preserve other assets.
a=P/'js'/'lingo-art.js'; t=a.read_text()
i=t.index('window.lingoArt=')+len('window.lingoArt='); end=t.index(';\nwindow.lingoOwl',i)
icons=json.loads(t[i:end])
icons['settings']='<path d="M10.1 2.1h3.8l.7 2.6 1.5.9 2.6-.7 1.9 3.3-1.9 1.9v1.8l1.9 1.9-1.9 3.3-2.6-.7-1.5.9-.7 2.6h-3.8l-.7-2.6-1.5-.9-2.6.7-1.9-3.3 1.9-1.9v-1.8L3.4 8.2l1.9-3.3 2.6.7 1.5-.9.7-2.6Z" fill="#7655BA" transform="translate(0 1.8)"/><path d="M10.1 1.7h3.8l.7 2.6 1.5.9 2.6-.7 1.9 3.3-1.9 1.9v1.8l1.9 1.9-1.9 3.3-2.6-.7-1.5.9-.7 2.6h-3.8l-.7-2.6-1.5-.9-2.6.7-1.9-3.3 1.9-1.9V9.7L3.4 7.8l1.9-3.3 2.6.7 1.5-.9.7-2.6Z" fill="#A879ED" stroke="#A879ED" stroke-width=".65" stroke-linejoin="round"/><path d="M10.7 2.7h2.6l.7 2.4 2.2 1.3 2.2-.5 1 1.7" fill="none" stroke="#DCC5FF" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="10.7" r="4.5" fill="#7655BA"/><circle cx="12" cy="10.4" r="3.4" fill="#F5EDFF"/><path d="M10.2 9.7a1.9 1.9 0 0 1 2.7-1.1" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>'
a.write_text(t[:i]+json.dumps(icons,separators=(',',':'))+t[end:])
(P/'assets'/'settings.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">'+icons['settings']+'</svg>')
