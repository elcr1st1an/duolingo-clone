from pathlib import Path
import json
R=Path(__file__).resolve().parent;P=R/'prototipo'
# Every track is a choreographed sequence, with neutral beginning/end unless otherwise stated.
# Marks: percentage -> CSS transform. Durations and easing are kept with the mood.
def r(*vals): return {p:f'rotate({v}deg)' for p,v in vals}
def t(*vals): return {p:v for p,v in vals}
def track(duration,tracks,caption):return dict(duration=duration,tracks=tracks,caption=caption)
S={
'neutral':track(4200,{
 'head':r((0,0),(18,-2),(40,0),(67,2),(100,0)),
 'fore-left':r((0,0),(23,3),(50,0),(74,-2),(100,0)),
 'fore-right':r((0,0),(35,-3),(65,2),(100,0)),
 'antenna':r((0,0),(25,4),(45,-2),(75,3),(100,0)),
},'Respira visualmente, parpadea y observa a su alrededor; sin flotar.'),
'welcome':track(3100,{
 'arm-right':r((0,0),(9,18),(20,-12),(35,-5),(49,-9),(65,4),(81,11),(100,0)),
 'fore-right':r((0,0),(10,19),(18,-12),(27,25),(36,-18),(45,26),(54,-16),(63,8),(78,4),(100,0)),
 'head':r((0,0),(12,4),(25,-7),(44,-4),(61,-5),(80,2),(100,0)),
 'body':t((0,'none'),(12,'rotate(2deg) scale(1.015,.99)'),(24,'rotate(-3deg) translateY(-1px)'),(52,'rotate(-1deg)'),(77,'rotate(1deg)'),(100,'none')),
 'arm-left':r((0,0),(22,9),(47,3),(78,-4),(100,0)),
 'antenna':r((0,0),(19,-9),(35,7),(53,-5),(79,4),(100,0)),
},'Anticipa el saludo, levanta la mano, dobla el codo, saluda tres veces y se relaja.'),
'explain':track(3400,{
 'arm-right':r((0,0),(10,12),(23,-12),(44,-3),(55,-15),(69,-5),(83,7),(100,0)),
 'fore-right':r((0,0),(13,9),(27,-19),(40,-8),(57,-22),(70,-5),(89,4),(100,0)),
 'head':t((0,'none'),(15,'rotate(-4deg)'),(31,'rotate(2deg) translateY(2px)'),(47,'rotate(-3deg)'),(65,'rotate(1deg) translateY(2px)'),(84,'rotate(-2deg)'),(100,'none')),
 'mouth':t((0,'scaleY(1)'),(11,'scaleY(.65)'),(18,'scaleY(1.5)'),(24,'scaleY(.7)'),(33,'scaleY(1.45)'),(42,'scaleY(.8)'),(56,'scaleY(1.45)'),(66,'scaleY(.65)'),(75,'scaleY(1.4)'),(88,'scaleY(.9)'),(100,'scaleY(1)')),
 'arm-left':r((0,0),(19,7),(42,3),(63,9),(90,0),(100,0)),
 'antenna':r((0,0),(21,-5),(48,4),(69,-3),(100,0)),
},'Señala el ejemplo con la mano, acompaña las frases con la cabeza y mueve la boca sin audio.'),
'thinking':track(4600,{
 'head':t((0,'none'),(17,'rotate(4deg)'),(34,'rotate(9deg) translateY(1px)'),(58,'rotate(7deg)'),(80,'rotate(-2deg)'),(100,'none')),
 'fore-right':r((0,0),(15,6),(31,-12),(50,-4),(66,-13),(83,5),(100,0)),
 'arm-right':r((0,0),(25,-7),(65,-3),(100,0)),
 'eyes':t((0,'none'),(15,'translateX(1px)'),(36,'translate(3px,-2px)'),(63,'translate(2px,-1px)'),(83,'translateX(-1px)'),(100,'none')),
 'antenna':r((0,0),(33,-5),(60,4),(100,0)),
 'effects':t((0,'translateY(0) scale(.85)'),(20,'translateY(-2px) scale(1)'),(48,'translateY(-5px) scale(1.04)'),(74,'translateY(-2px) scale(1)'),(100,'translateY(0) scale(.85)')),
},'Mira hacia arriba, acerca la mano al rostro, inclina la cabeza y vuelve a observar.'),
'correct':track(1800,{
 'body':t((0,'none'),(12,'scale(1.055,.94)'),(31,'translateY(-14px) scale(.97,1.03)'),(47,'translateY(-7px) rotate(-2deg)'),(60,'translateY(0) scale(1.035,.965)'),(78,'translateY(-2px)'),(100,'none')),
 'arm-left':r((0,0),(13,-14),(32,20),(47,11),(63,-5),(80,3),(100,0)),
 'arm-right':r((0,0),(13,14),(32,-22),(47,-10),(63,6),(80,-3),(100,0)),
 'fore-left':r((0,0),(19,-11),(35,18),(57,-8),(77,3),(100,0)),
 'fore-right':r((0,0),(19,11),(35,-18),(57,8),(77,-3),(100,0)),
 'head':r((0,0),(15,3),(34,-4),(57,4),(74,-1),(100,0)),
 'antenna':r((0,0),(20,8),(40,-9),(59,7),(80,-3),(100,0)),
 'shadow':t((0,'none'),(31,'scale(.72,.85)'),(61,'scale(1.08,1)'),(100,'none')),
 'effects':t((0,'scale(.45)'),(23,'scale(.8)'),(43,'scale(1.12)'),(63,'scale(.97)'),(100,'scale(1)')),
},'Pequeña anticipación, salto de acierto, brazos arriba, aterrizaje suave y comprobación.'),
'encourage':track(2500,{
 'arm-left':r((0,0),(12,-8),(33,20),(56,13),(74,4),(100,0)),
 'arm-right':r((0,0),(12,8),(33,-19),(56,-13),(74,-4),(100,0)),
 'fore-left':r((0,0),(23,-15),(44,12),(65,-3),(100,0)),
 'fore-right':r((0,0),(23,15),(44,-12),(65,3),(100,0)),
 'head':t((0,'none'),(18,'rotate(5deg) translateY(1px)'),(37,'rotate(-2deg) translateY(3px)'),(54,'rotate(4deg) translateY(1px)'),(73,'rotate(0)'),(100,'none')),
 'body':t((0,'none'),(28,'rotate(2deg)'),(64,'rotate(-1deg)'),(100,'none')),
 'antenna':r((0,0),(33,5),(61,-4),(100,0)),
},'Gesto cálido, abre los brazos, asiente y ofrece apoyo sin reprochar.'),
'practice':track(3100,{
 'arm-right':r((0,0),(13,7),(31,-12),(43,-4),(62,-11),(82,5),(100,0)),
 'fore-right':r((0,0),(18,13),(36,-12),(57,-10),(78,7),(100,0)),
 'head':t((0,'none'),(21,'rotate(-5deg)'),(40,'rotate(-1deg) translateY(3px)'),(57,'rotate(-5deg)'),(75,'rotate(0) translateY(1px)'),(100,'none')),
 'eyes':t((0,'none'),(22,'translateX(2px)'),(65,'translateX(2px)'),(100,'none')),
 'arm-left':r((0,0),(31,7),(59,4),(80,-2),(100,0)),
},'Muestra la tarjeta, dirige la mirada al material y asiente para invitar a repasar.'),
'celebrate':track(2900,{
 'body':t((0,'none'),(9,'scale(1.08,.92)'),(24,'translate(-4px,-23px) rotate(-8deg) scale(.96,1.04)'),(39,'translate(-3px,0) rotate(-3deg) scale(1.06,.94)'),(48,'scale(1.04,.96)'),(65,'translate(4px,-19px) rotate(8deg) scale(.96,1.04)'),(79,'translate(2px,0) rotate(3deg) scale(1.06,.94)'),(90,'rotate(-1deg)'),(100,'none')),
 'arm-left':r((0,0),(10,-12),(26,25),(40,-9),(65,20),(82,-9),(93,4),(100,0)),
 'arm-right':r((0,0),(10,12),(26,-25),(40,9),(65,-20),(82,9),(93,-4),(100,0)),
 'fore-left':r((0,0),(15,-18),(30,24),(45,-10),(66,18),(85,-6),(100,0)),
 'fore-right':r((0,0),(15,18),(30,-24),(45,10),(66,-18),(85,6),(100,0)),
 'foot-left':t((0,'none'),(24,'translateY(-1px) rotate(-12deg)'),(39,'none'),(65,'rotate(9deg)'),(79,'none'),(100,'none')),
 'foot-right':t((0,'none'),(24,'rotate(9deg)'),(39,'none'),(65,'rotate(12deg) translateY(-1px)'),(79,'none'),(100,'none')),
 'head':r((0,0),(13,4),(27,-4),(41,3),(66,4),(81,-3),(100,0)),
 'antenna':r((0,0),(24,-11),(43,10),(65,11),(81,-10),(92,3),(100,0)),
 'shadow':t((0,'none'),(24,'scale(.58,.82)'),(39,'scale(1.09,1)'),(65,'scale(.66,.86)'),(79,'scale(1.07,1)'),(100,'none')),
 'effects':t((0,'scale(.4)'),(22,'scale(1.08)'),(40,'scale(.98)'),(64,'scale(1.13)'),(80,'scale(1.01)'),(100,'scale(1)')),
},'Dos saltos alternados con anticipación, giro del cuerpo, pies flexionados, destellos y aterrizaje.'),
'achievement':track(2500,{
 'body':t((0,'none'),(13,'scale(1.05,.96)'),(30,'translateY(-12px) rotate(-5deg)'),(46,'translateY(0) scale(1.03,.97)'),(64,'rotate(3deg)'),(82,'rotate(-1deg)'),(100,'none')),
 'arm-left':r((0,0),(23,20),(45,-4),(69,7),(100,0)),
 'arm-right':r((0,0),(23,-23),(42,-8),(64,-15),(85,4),(100,0)),
 'fore-right':r((0,0),(18,14),(35,-18),(56,-6),(76,8),(100,0)),
 'head':r((0,0),(22,-5),(43,3),(68,-3),(100,0)),
 'antenna':r((0,0),(25,-8),(51,6),(76,-3),(100,0)),
 'effects':t((0,'scale(.45)'),(25,'scale(.75)'),(48,'scale(1.12)'),(70,'scale(.95)'),(100,'scale(1)')),
 'shadow':t((0,'none'),(30,'scale(.78,.9)'),(46,'none'),(100,'none')),
},'Presenta el logro con un salto pequeño, levanta la mano y deja que la insignia destaque.'),
'loading':track(2400,{
 'head':r((0,0),(20,-3),(50,2),(80,-1),(100,0)),
 'antenna':r((0,0),(20,-6),(50,6),(80,-3),(100,0)),
 'arm-left':r((0,0),(30,4),(60,-2),(100,0)),
 'arm-right':r((0,0),(30,-4),(60,2),(100,0)),
},'La pantalla marca el progreso con tres pulsos alternados y la antena acompaña el ritmo.'),
'surprise':track(1900,{
 'body':t((0,'none'),(15,'translateY(2px) scale(1.04,.96)'),(32,'translateY(-16px) scale(.95,1.055)'),(54,'translateY(0) scale(1.03,.97)'),(73,'rotate(-2deg)'),(100,'none')),
 'arm-left':r((0,0),(17,-10),(32,23),(49,6),(72,-5),(100,0)),
 'arm-right':r((0,0),(17,10),(32,-23),(49,-6),(72,5),(100,0)),
 'fore-left':r((0,0),(31,20),(62,-8),(100,0)),
 'fore-right':r((0,0),(31,-20),(62,8),(100,0)),
 'head':r((0,0),(14,4),(35,-6),(64,3),(100,0)),
 'eyes':t((0,'scale(1)'),(32,'scale(1.12)'),(56,'scale(1)'),(100,'scale(1)')),
 'antenna':r((0,0),(32,-10),(55,8),(80,-3),(100,0)),
 'effects':t((0,'scale(.35)'),(30,'scale(1.13)'),(52,'scale(.95)'),(100,'scale(1)')),
 'shadow':t((0,'none'),(32,'scale(.74,.85)'),(54,'none'),(100,'none')),
},'Se sorprende, abre los ojos, da un saltito y levanta las manos frente al descubrimiento.'),
'rest':track(3400,{
 'arm-right':r((0,0),(13,14),(30,-13),(45,-3),(60,-10),(76,9),(100,0)),
 'fore-right':r((0,0),(16,20),(27,-19),(39,22),(51,-14),(63,12),(81,3),(100,0)),
 'head':r((0,0),(18,-7),(44,-3),(61,-5),(82,3),(100,0)),
 'antenna':r((0,0),(22,-8),(47,5),(73,-4),(100,0)),
},'Se despide con dos saludos más lentos, inclina la cabeza y queda tranquilo.'),
}

# Final polish after visual frame inspection. Raised-arm actions start and end with arms
# lowered, and wide outward arcs keep the cyan hands visible beyond the helmet.
for mood in ('correct','celebrate','achievement','surprise'):
 for side,sgn in [('left',-1),('right',1)]:
  for joint,lower in [('arm',45),('fore',100)]:
   k=f'{joint}-{side}'
   if k not in S[mood]['tracks']:
    S[mood]['tracks'][k]=r((0,sgn*lower),(30,sgn*8),(65,sgn*4),(100,sgn*lower))
   tr=S[mood]['tracks'][k]
   # reverse previously inward peak rotations, keeping only gentler secondary motion.
   for pct,val in list(tr.items()):
    if pct not in (0,100):
     import re
     a=float(re.search(r'rotate\(([-.0-9]+)deg\)',val).group(1))
     tr[pct]=f'rotate({-a:g}deg)'
   tr[0]=f'rotate({sgn*lower}deg)'+(' scale(.65)' if joint=='arm' else '');tr[100]=tr[0]
   # Gradual settling from final action back to the low position.
   tr[92]=f'rotate({sgn*(lower*.88):g}deg)'+(' scale(.73)' if joint=='arm' else '')
   S[mood]['tracks'][k]=dict(sorted(tr.items()))
for mood in ('welcome','rest'):
 for joint,lower in [('arm',45),('fore',100)]:
  k=f'{joint}-right';tr=S[mood]['tracks'][k]
  tr[0]=f'rotate({lower}deg)'+(' scale(.65)' if joint=='arm' else '');tr[100]=tr[0];tr[91]=f'rotate({lower*.84:g}deg)'+(' scale(.73)' if joint=='arm' else '')
  S[mood]['tracks'][k]=dict(sorted(tr.items()))

# Compensate hand size while the arm retracts, preserving the approved proportions.
for mood in ('correct','celebrate','achievement','surprise','welcome','rest'):
 for side in (('right',) if mood in ('welcome','rest') else ('left','right')):
  S[mood]['tracks']['hand-'+side]=t((0,'scale(1.538)'),(12,'scale(1)'),(80,'scale(1)'),(92,'scale(1.37)'),(100,'scale(1.538)'))
base='''/* V7: articulated vector rig, no video or runtime dependency. Static logo; reduced-motion supported. */
.mascot{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;overflow:visible}
.mascot svg{width:100%;height:100%;display:block;overflow:visible}
.logo-robot{width:38px;height:34px}.rail-robot{width:96px;height:96px}.sidebar-robot{width:85px;height:85px}
.mascot .rig-body,.mascot .rig-head,.mascot .rig-arm-left,.mascot .rig-arm-right,.mascot .rig-fore-left,.mascot .rig-fore-right,.mascot .rig-hand-left,.mascot .rig-hand-right,.mascot .rig-eyes,.mascot .rig-eye-left,.mascot .rig-eye-right,.mascot .rig-antenna,.mascot .rig-antenna-light,.mascot .rig-shadow,.mascot .rig-effects,.mascot .rig-mouth,.mascot .rig-dot,.mascot .rig-foot-left,.mascot .rig-foot-right,.mascot .rig-chest-light,.mascot .rig-fx-1,.mascot .rig-fx-2,.mascot .rig-fx-3{transform-box:view-box}
.mascot .rig-body{transform-origin:80px 144px}.mascot .rig-head{transform-origin:80px 93px}
.mascot .rig-arm-left{transform-origin:53px 105px}.mascot .rig-arm-right{transform-origin:107px 105px}
.mascot .rig-fore-left,.mascot .rig-fore-right{transform-origin:var(--ex) var(--ey)}
.mascot .rig-hand-left,.mascot .rig-hand-right{transform-origin:var(--hx) var(--hy)}
.mascot .rig-foot-left{transform-origin:62px 141px}.mascot .rig-foot-right{transform-origin:98px 141px}
.mascot .rig-eyes{transform-origin:80px 58px}
.mascot .rig-eye-left{transform-origin:64px 58px}.mascot .rig-eye-right{transform-origin:96px 58px}
.mascot .rig-eye-left,.mascot .rig-eye-right{animation:rig-blink 5.1s ease-in-out infinite}
.mascot--rest .rig-eye-left,.mascot--rest .rig-eye-right{animation:none}
.mascot .rig-antenna{transform-origin:80px 30px}.mascot .rig-antenna-light{transform-origin:80px 15px;animation:rig-indicator 4.8s ease-in-out infinite}
.mascot .rig-mouth{transform-origin:80px 72px}.mascot .rig-shadow{transform-origin:80px 148px}
.mascot .rig-effects{transform-origin:80px 80px}.mascot .rig-chest-light{transform-origin:80px 112px}
.mascot .rig-fx-1,.mascot .rig-fx-2,.mascot .rig-fx-3{transform-origin:80px 65px}
@keyframes rig-blink{0%,32%,36%,72%,76%,100%{transform:scaleY(1)}34%,74%{transform:scaleY(.12)}}
@keyframes rig-indicator{0%,100%{opacity:1}45%{opacity:.72}54%{opacity:1}}
.mascot--loading .rig-dot{animation:rig-dot 1.2s ease-in-out infinite}
.mascot--loading .rig-dot-2{animation-delay:.16s}.mascot--loading .rig-dot-3{animation-delay:.32s}
@keyframes rig-dot{0%,100%{opacity:.32;transform:translateY(1px)}45%{opacity:1;transform:translateY(-4px)}}
.mascot--correct .rig-effects,.mascot--achievement .rig-effects,.mascot--celebrate .rig-effects,.mascot--surprise .rig-effects{animation-fill-mode:both}
.mascot--correct .rig-chest-light,.mascot--achievement .rig-chest-light,.mascot--celebrate .rig-chest-light{animation:rig-chest 1.2s ease-in-out 1}
@keyframes rig-chest{0%,100%{opacity:1}40%{opacity:.62}65%{opacity:1}}
.mascot--celebrate .rig-fx-2{animation:rig-spark 1.25s ease-out 1}.mascot--celebrate .rig-fx-3{animation:rig-spark 1.35s .16s ease-out 1}
@keyframes rig-spark{0%{opacity:0;transform:scale(.5)}40%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
@media(max-width:700px){.brand-mobile .logo-robot{width:30px;height:28px}.rail-robot{width:77px;height:77px}}
'''
gen=[]
for mood,spec in S.items():
 # Repeat only genuinely calm states; semantic actions run once.
 n='infinite' if mood in ('neutral','thinking','loading') else '1'
 for node,frames in spec['tracks'].items():
  name=f'v7-{mood}-{node}'
  gen.append(f'.mascot--{mood} .rig-{node}'+'{animation:'+f'{name} {spec["duration"]}ms cubic-bezier(.35,.01,.30,1) {n} both'+'}')
  gen.append('@keyframes '+name+'{'+''.join(f'{p}%{{transform:{v};}}' for p,v in frames.items())+'}')
gen.append('@media(prefers-reduced-motion:reduce){.mascot,.mascot *{animation:none!important;transform:none!important}}.reduced .mascot,.reduced .mascot *{animation:none!important;transform:none!important}')
(P/'css'/'mascot.css').write_text(base+'\n'.join(gen)+'\n')
(P/'js'/'motion-spec.js').write_text('window.motionSpec='+json.dumps({k:{'duration':v['duration'],'caption':v['caption']} for k,v in S.items()},ensure_ascii=False,separators=(',',':'))+';\n')
# Keep structured motion spec for future React integration and frame-by-frame QA.
(P/'assets'/'mascot'/'motion.json').write_text(json.dumps(S,indent=2,ensure_ascii=False))
