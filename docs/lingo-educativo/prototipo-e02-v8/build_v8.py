from pathlib import Path
import re,json,copy,xml.etree.ElementTree as E
R=Path(__file__).parent; P=R/'prototipo' if (R/'prototipo').is_dir() else R; A=P/'assets/mascot'; SRC=next(p for p in [R.parent/'lingo-e02-v7'/'prototipo',R.parent/'prototipo-e02-v7'] if (p/'assets/mascot').is_dir())
E.register_namespace('',"http://www.w3.org/2000/svg")
def get(root,cls):return next(i for i in root.iter() if i.get('class')==cls)
def xml(el):return E.tostring(el,encoding='unicode').replace(' xmlns="http://www.w3.org/2000/svg"','')
def g(cls,content,attrs=''):return f'<g class="{cls}" {attrs}>{content}</g>'
# The two arms are exact mirrored copies of a single mechanism. All rotations
# occur at the local origin of a fixed-length joint; geometry NEVER scales.
def arm(side):
 sign=-1 if side=='left' else 1; sx=45 if side=='left' else 115
 upper=g('rig-upper','<rect x="-1" y="-6.5" width="23" height="14" rx="7" fill="#859EA6"/><rect x="0" y="-6.8" width="22" height="11.8" rx="5.9" fill="#E2EBEB" stroke="#A9BFC3" stroke-width="1"/><path d="M7 -3.5H17" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>')
 elbow=g('rig-elbow','<circle r="6.5" fill="#849BA2"/><circle cy="-0.5" r="5.4" fill="#B9CCCF"/><circle cy="-0.6" r="3.1" fill="#F5FAFA" stroke="#91ABB0" stroke-width=".7"/>')
 hand=g('rig-hand-'+side,'<rect x="-7.5" y="-8.5" width="16.5" height="18" rx="7.8" fill="#168BCB"/><rect x="-7.5" y="-9.4" width="16.5" height="16.5" rx="7.5" fill="#1CB0F6"/><path d="M-3 -6.5H2" stroke="#9EE7FF" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 3V5" stroke="#168BCB" stroke-width="1.2" stroke-linecap="round"/>')
 fore=g('rig-fore-'+side,'<g class="rig-fore-shell"><rect x="0" y="-6" width="20" height="12.8" rx="6.3" fill="#859EA6"/><rect x="0" y="-6.4" width="20" height="10.8" rx="5.4" fill="#F0F5F5" stroke="#A9BFC3" stroke-width="1"/><path d="M7 -3.4H14" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>'+g('rig-wrist-anchor',hand,'transform="translate(19 0)"'),'transform="rotate(-14)"')
 shell=g('rig-arm-'+side,upper+g('rig-elbow-anchor',fore+elbow,'transform="translate(21 0)"'),'transform="rotate(53)"')
 return g('rig-arm-anchor-'+side,shell,f'transform="translate({sx} 109) scale({sign} 1)"')
def socket(side):
 x=45 if side=='left' else 115
 # fixed mounting plate, attached to chassis, not an ornamental floating dot.
 return g('rig-shoulder-'+side,f'<circle cx="{x}" cy="109.8" r="9" fill="#8F71BC"/><circle cx="{x}" cy="109" r="8.4" fill="#A879ED" stroke="#8F71BC" stroke-width=".9"/><circle cx="{x}" cy="108.5" r="5.3" fill="#CEB5FF"/><circle cx="{x}" cy="108.5" r="2.8" fill="#8659C9"/><circle cx="{x-1.1}" cy="107.2" r="1" fill="#F3E8FF"/>',f'data-center="{x},109"')
# Actual hand-space and body-space props designed independently from the limb.
heart='<g class="rig-heart" transform="translate(0 -6)"><path d="M80 135C69 128 64 122 65 116C66 109 75 107 80 114C85 107 94 109 95 116C96 122 91 128 80 135Z" fill="#A879ED"/><path d="M80 132C69 125 66 120 67 115C68 109 75 109 80 116C85 109 92 109 93 115C94 120 90 125 80 132Z" fill="#CE82FF"/><path d="M70 115Q73 111 76 114" fill="none" stroke="#F5D9FF" stroke-width="2.5" stroke-linecap="round"/></g>'
card='<g class="rig-card" transform="translate(153 91)"><rect x="-13" y="-13" width="34" height="28" rx="6" fill="#138CCB"/><rect x="-13" y="-15" width="34" height="26" rx="6" fill="#1CB0F6"/><path d="M-5 -6H13M-5 0H9M-5 6H6" stroke="white" stroke-width="2.4" stroke-linecap="round"/></g>'
code='<g class="rig-code" transform="translate(153 72)"><rect x="-13" y="-12" width="35" height="27" rx="6" fill="#188ABE"/><rect x="-13" y="-14" width="35" height="26" rx="6" fill="#1CB0F6"/><path d="m-1 -6-5 5 5 5m10-10 5 5-5 5" stroke="white" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
art={}
old=(SRC/'js/mascot.js').read_text()
moods=json.loads(old.split('window.mascotMoods=')[1].strip().rstrip(';'))
for mood in moods:
 root=E.parse(SRC/'assets/mascot'/f'{mood}.svg').getroot()
 chest=copy.deepcopy(get(root,'rig-chest'))
 for n in list(chest):
  if n.tag.endswith('circle') and n.get('fill')=='#CE82FF':chest.remove(n)
 # Neck collar and two integrated socket mounting brackets. Both identical geometry.
 bracket='<rect x="39" y="102" width="17" height="15" rx="7.5" fill="#B8C9CE"/><rect x="104" y="102" width="17" height="15" rx="7.5" fill="#B8C9CE"/><rect x="68" y="92" width="24" height="11" rx="5" fill="#9CAFB6"/>'
 head=get(root,'rig-head')
 if mood=='rest':
  happy=E.parse(SRC/'assets/mascot/welcome.svg').getroot()
  head=copy.deepcopy(head)
  for cls in ('rig-eyes','rig-mouth'):
   old=get(head,cls);head.remove(old);head.append(copy.deepcopy(get(happy,cls)))
 body=xml(get(root,'rig-feet'))+bracket+xml(chest)+xml(head)
 body+=arm('left')+arm('right')+socket('left')+socket('right')
 if mood=='encourage':body+=heart
 if mood=='explain':body+=code
 if mood=='practice':body+=card
 fx=next((xml(x) for x in root.iter() if x.get('class')=='rig-effects'),'')
 if mood=='achievement':
  fx='<g class="rig-effects"><g class="rig-fx-1"><path d="M16 28l3 7 8 2-8 2-3 7-3-7-8-2 8-2zM151 11l2 5 5 2-5 1-2 5-2-5-5-1 5-2z" fill="#FFD85A"/></g><g transform="translate(144 42)"><circle cy="1.5" r="14" fill="#E7AB12"/><circle r="14" fill="#FFD85A" stroke="#E7AB12" stroke-width="1"/><path d="M0 -9 2.8 -3 9 -2 4.5 2.8 5.5 8.5 0 5.5-5.5 8.5-4.5 2.8-9-2-2.8-3Z" fill="white"/><path d="M-9 -5Q-6 -10 -2 -10" stroke="#FFF4C4" stroke-width="2" stroke-linecap="round"/></g></g>'
 shadow=xml(get(root,'rig-shadow'))
 # zero-based viewBox, explicit parent translation for original body coordinates.
 s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 210" fill="none" role="img" aria-label="{moods[mood][0]}"><g transform="translate(30 30)">{shadow}{g("rig-body",body)}{fx}</g></svg>'
 art[mood]=s;(A/f'{mood}.svg').write_text(s)
art['logo']=(A/'logo.svg').read_text()
(P/'js/mascot.js').write_text('window.mascotArt='+json.dumps(art,ensure_ascii=False,separators=(',',':'))+';\nwindow.mascotMoods='+json.dumps(moods,ensure_ascii=False)+';\n')
S=json.loads((SRC/'assets/mascot/motion.json').read_text())
# outward X local coordinates: 0 = extended, +90 = down, negative = up.
# Rest = 65, -6; elbow is a hinge. Pose sequences spend most time at readable extremes.
def pose(*pairs):return {str(p):f'rotate({a}deg)' for p,a in pairs}
N=[(0,53),(100,53)]; F=[(0,-14),(100,-14)]
def setarms(m,l=N,lf=F,r=N,rf=F):
 tracks=S[m]['tracks']
 for k in list(tracks):
  if k.startswith(('arm-','fore-','hand-')):del tracks[k]
 for k,vals in zip(('arm-left','fore-left','arm-right','fore-right'),(l,lf,r,rf)):tracks[k]=pose(*vals)
for m in S:setarms(m)
setarms('neutral',[(0,53),(35,56),(72,51),(100,53)],F,[(0,53),(35,51),(72,56),(100,53)],F)
setarms('welcome',[(0,53),(30,57),(70,60),(100,53)],F,[(0,53),(12,55),(26,-8),(75,-4),(88,45),(100,53)],[(0,-14),(12,-12),(26,-67),(36,-91),(46,-62),(56,-91),(66,-62),(75,-70),(88,-50),(100,-14)])
setarms('explain',N,F,[(0,53),(18,16),(36,8),(51,18),(65,10),(82,20),(100,53)],[(0,-14),(18,-72),(36,-65),(51,-74),(65,-62),(82,-60),(100,-14)])
setarms('thinking',N,F,[(0,53),(18,13),(34,5),(75,8),(91,46),(100,53)],[(0,-14),(18,-85),(34,-139),(60,-135),(75,-142),(91,-53),(100,-14)])
for m in ('correct','celebrate','achievement','surprise'):
 p=[(0,53),(12,80),(30,-17),(48,-2),(66,6),(82,45),(100,53)]
 f=[(0,-14),(12,7),(30,-58),(48,-69),(66,-50),(82,-20),(100,-14)]
 if m=='celebrate':
  p=[(0,53),(9,77),(24,-21),(39,32),(48,70),(65,-15),(79,33),(100,53)]
  f=[(0,-14),(9,5),(24,-53),(39,-42),(48,-8),(65,-65),(79,-44),(100,-14)]
 if m=='surprise':
  p=[(0,53),(15,75),(32,-5),(54,10),(73,25),(100,53)]
  f=[(0,-14),(15,5),(32,-92),(54,-80),(73,-60),(100,-14)]
 setarms(m,p,f,p,f)
setarms('encourage',[(0,53),(15,68),(35,70),(72,70),(86,70),(100,53)],[(0,-14),(15,24),(35,134),(72,134),(86,45),(100,-14)],[(0,53),(15,68),(35,70),(72,70),(86,70),(100,53)],[(0,-14),(15,24),(35,134),(72,134),(86,45),(100,-14)])
setarms('practice',N,F,[(0,53),(20,18),(70,18),(85,35),(100,53)],[(0,-14),(20,-68),(70,-68),(85,-42),(100,-14)])
setarms('rest',N,F,[(0,53),(17,50),(30,-8),(76,-3),(88,50),(100,53)],[(0,-14),(17,-24),(30,-70),(43,-90),(55,-62),(68,-85),(76,-70),(88,-48),(100,-14)])
# Eliminate all stretching of rigid chassis. Keep body translations / rolls only.
for m,spec in S.items():
 for k,v in spec['tracks'].get('body',{}).items():
  spec['tracks']['body'][k]=re.sub(r'\s*scale\([^)]*\)','',v).strip() or 'none'
# Update effect designs and use gentle opacity-only appearance of floating tiles/heart.
S['encourage']['caption']='Ofrece un corazón al centro con ambas manos, asiente y baja los brazos sin deformar las articulaciones.'
S['explain']['caption']='Abre la mano hacia el ejemplo de código, acompaña la explicación con la cabeza y regresa al reposo.'
S['practice']['caption']='Presenta una tarjeta de repaso, asiente y conserva el mismo mecanismo de brazos.'
S['thinking']['caption']='Acerca la mano al costado inferior del casco y mira arriba; ambos brazos mantienen la misma longitud.'
S['rest']['caption']='Saluda con un codo articulado, inclina la cabeza y baja la mano de forma natural.'
# Base CSS keeps facial/body tracks, with updated origin coordinate frames.
base=(SRC/'css/mascot.css').read_text().split('.mascot--neutral .rig-head')[0].replace('V7:','V8:')
base=re.sub(r'\.mascot \.rig-arm-left\{transform-origin:[^}]+\}\.mascot \.rig-arm-right\{transform-origin:[^}]+\}', '.mascot .rig-arm-left,.mascot .rig-arm-right{transform-origin:0 0}',base)
base=re.sub(r'\.mascot \.rig-fore-left,\.mascot \.rig-fore-right\{transform-origin:[^}]+\}', '.mascot .rig-fore-left,.mascot .rig-fore-right{transform-origin:0 0}',base)
base=re.sub(r'\.mascot \.rig-hand-left,\.mascot \.rig-hand-right\{transform-origin:[^}]+\}', '.mascot .rig-hand-left,.mascot .rig-hand-right{transform-origin:0 0}',base)
# Defaults are valid neutral poses, including when motion is disabled.
base+='\n.mascot .rig-arm-left,.mascot .rig-arm-right{transform:rotate(53deg)}.mascot .rig-fore-left,.mascot .rig-fore-right{transform:rotate(-14deg)}\n'
gen=[]
for mood,spec in S.items():
 n='infinite' if mood in ('neutral','thinking','loading') else '1'
 for node,frames in spec['tracks'].items():
  name=f'v8-{mood}-{node}'
  gen.append(f'.mascot--{mood} .rig-{node}'+'{animation:'+f'{name} {spec["duration"]}ms cubic-bezier(.31,.08,.37,.99) {n} both'+'}')
  gen.append('@keyframes '+name+'{'+''.join(f'{p}%{{transform:{v};}}' for p,v in sorted(frames.items(),key=lambda x:float(x[0])))+'}')
gen.append('''@keyframes v8-prop{0%,12%,100%{opacity:0}25%,80%{opacity:1}94%{opacity:0}}
@keyframes v8-heart{0%,24%,87%,100%{opacity:0}34%,73%{opacity:1}}
.mascot--encourage .rig-heart{animation:v8-heart 2500ms ease-in-out both}
.mascot--explain .rig-code{animation:v8-prop 3400ms ease-in-out both}
.mascot--practice .rig-card{animation:v8-prop 3100ms ease-in-out both}
@media(prefers-reduced-motion:reduce){.mascot,.mascot *{animation:none!important}}.reduced .mascot,.reduced .mascot *{animation:none!important}
@media(prefers-reduced-motion:reduce){.mascot .rig-heart,.mascot .rig-code,.mascot .rig-card{display:none}}.reduced .mascot .rig-heart,.reduced .mascot .rig-code,.reduced .mascot .rig-card{display:none}
''')
(P/'css/mascot.css').write_text(base+'\n'.join(gen)+'\n')
(P/'js/motion-spec.js').write_text('window.motionSpec='+json.dumps({k:{'duration':v['duration'],'caption':v['caption']} for k,v in S.items()},ensure_ascii=False,separators=(',',':'))+';\n')
(A/'motion.json').write_text(json.dumps(S,indent=2,ensure_ascii=False))
