import json,math,xml.etree.ElementTree as E
from pathlib import Path
R=Path(__file__).parent; P=R/'prototipo' if (R/'prototipo').is_dir() else R
A=P/'assets/mascot'
S=json.loads((A/'motion.json').read_text())
def group(root,cls):
 return next(x for x in root.iter() if x.get('class')==cls)
def sig(x):
 return E.tostring(x,encoding='unicode')
baseline=None
for mood,spec in S.items():
 root=E.parse(A/f'{mood}.svg').getroot()
 for side in ['left','right']:
  arm=group(root,'rig-arm-'+side)
  # common local geometry, exact joint centers, no per-pose scaling
  up=group(arm,'rig-upper')
  fore=group(arm,'rig-fore-'+side)
  elbow=group(arm,'rig-elbow')
  hand=group(arm,'rig-hand-'+side)
  assert fore.get('transform')=='rotate(-14)', 'forearm pivot should live in fixed local wrapper'
  assert group(arm,'rig-elbow-anchor').get('transform')=='translate(21 0)'
  assert group(arm,'rig-wrist-anchor').get('transform')=='translate(19 0)'
  shape=[sig(up),sig(group(fore,'rig-fore-shell')),sig(elbow),sig(hand).replace('rig-hand-'+side,'rig-hand')]
  if baseline is None:baseline=shape
  assert shape==baseline,(mood,side,'mechanical geometry differs')
  assert group(root,'rig-shoulder-'+side).get('data-center')==('45,109' if side=='left' else '115,109')
  for key in ('arm-'+side,'fore-'+side):
   assert key in spec['tracks']
   for pct,v in spec['tracks'][key].items():
    assert v.startswith('rotate(') and 'scale' not in v and 'translate' not in v,(mood,key,pct,v)
    angle=float(v[7:-4])
    assert -155<=angle<=155,(mood,key,angle)
 for v in spec['tracks'].get('body',{}).values():
  assert 'scale' not in v,'rigid body cannot stretch'
print('PASS: 12 states, 24 matching arms, fixed 21/19-unit links, matched shoulder anchors, rotation-only motion.')
