from pathlib import Path
import json
ROOT=Path(__file__).resolve().parent
P=ROOT/'prototipo'
A=P/'assets'/'mascot'
A.mkdir(exist_ok=True,parents=True)
G='#58CC02'; DARK='#58A700'; SHADE='#398900'; SCREEN='#173E47'; MINT='#C4FFAD'; GOLD='#FFD85A'; BLUE='#1CB0F6'
# Preserve the E00 robot's green rounded shell, dark face, yellow antenna and illuminated eyes.
# One shared geometry: only pose, facial expression, and small props differ.
moods={
 'neutral':('Logo / reposo','Identidad y estados neutros','idle'),
 'welcome':('Bienvenida','Acceso y primer día','wave'),
 'explain':('Explicación','Lectura, conceptos y ejemplos','point'),
 'thinking':('Concentración','Durante ejercicios','think'),
 'correct':('¡Correcto!','Respuesta acertada','pop'),
 'encourage':('Inténtalo otra vez','Error sin penalización','support'),
 'practice':('Repaso','Practicar y reforzar conocimientos','idle'),
 'celebrate':('Celebración','Lección completada','celebrate'),
 'achievement':('Logro','Unidad terminada o nueva marca','celebrate'),
 'loading':('Preparando','Carga breve y transición','idle'),
 'surprise':('Descubrimiento','Pista o concepto nuevo','pop'),
 'rest':('Nos vemos','Cierre de una sesión','idle')
}
def stroke(d,color=MINT,w=5):
 return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def show(m,head_only=False):
 body='<ellipse cx="80" cy="148" rx="41" ry="6" fill="#173E47" opacity=".10"/>'
 # limbs and chest, softly shaded, no hard outline on the shell
 if m in ('welcome','correct','celebrate','achievement','surprise'):
  la='M53 105 Q37 110 25 88'; ra='M107 105 Q125 103 132 81'
 elif m=='explain':
  la='M53 105 Q37 116 33 130'; ra='M107 105 Q129 112 140 98'
 elif m=='thinking':
  la='M53 105 Q37 119 41 130'; ra='M107 105 Q119 104 106 87'
 elif m=='encourage':
  la='M53 105 Q34 108 26 119'; ra='M107 105 Q126 108 134 119'
 else:
  la='M53 105 Q39 117 37 132'; ra='M107 105 Q121 117 123 132'
 body+=stroke(la,'#9AABAF',12)+stroke(ra,'#9AABAF',12)+stroke(la,'#DCE4E5',8)+stroke(ra,'#DCE4E5',8)
 # green endpoints for tactile gloves
 import re
 for arm in (la,ra):
  pts=re.findall(r'\d+',arm)
  ax,ay=pts[-2:]
  body+=f'<circle cx="{ax}" cy="{ay}" r="7.5" fill="#1899D6"/><circle cx="{ax}" cy="{int(ay)-1}" r="6.3" fill="#1CB0F6"/>'
 body+='<rect x="48" y="96" width="64" height="42" rx="18" fill="#A8B9BD"/><rect x="48" y="94" width="64" height="37" rx="17" fill="#F3F7F7" stroke="#CFDADB" stroke-width="1.6"/><circle cx="49" cy="110" r="4.5" fill="#CE82FF"/><circle cx="111" cy="110" r="4.5" fill="#CE82FF"/><path d="M55 118Q57 128 66 130H94Q103 128 105 118" stroke="#DCE4E5" stroke-width="2" fill="none"/><rect x="64" y="103" width="32" height="18" rx="8" fill="#58CC02"/><path d="m76 107-5 5 5 5m8-10 5 5-5 5" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="47" y="131" width="29" height="14" rx="7" fill="#91A3A8"/><rect x="84" y="131" width="29" height="14" rx="7" fill="#91A3A8"/><rect x="47" y="130" width="29" height="11" rx="6" fill="#F0E7FF" stroke="#CDB5E9" stroke-width="1.2"/><rect x="84" y="130" width="29" height="11" rx="6" fill="#F0E7FF" stroke="#CDB5E9" stroke-width="1.2"/><path d="M50 138h23M87 138h23" stroke="#A773DF" stroke-width="2.4" stroke-linecap="round"/>'
 head='<path d="M80 18v17" stroke="#A8B9BD" stroke-width="7" stroke-linecap="round"/><circle cx="80" cy="15" r="8" fill="'+GOLD+'"/><circle cx="77.5" cy="12.5" r="2.5" fill="#FFF4C4"/><rect x="22" y="40" width="17" height="42" rx="9" fill="#1CB0F6"/><rect x="121" y="40" width="17" height="42" rx="9" fill="#1CB0F6"/><path d="M24 49v10M136 49v10" stroke="#91E1FF" stroke-width="3" stroke-linecap="round"/><rect x="28" y="28" width="104" height="75" rx="28" fill="#A8B9BD"/><rect x="28" y="25" width="104" height="72" rx="28" fill="#F3F7F7" stroke="#CFDADB" stroke-width="1.7"/><path d="M39 46Q46 34 60 34" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="39" y="36" width="82" height="53" rx="18" fill="#BACBCD"/><rect x="41" y="38" width="78" height="49" rx="16" fill="'+SCREEN+'"/><path d="M71 30h18" stroke="#58CC02" stroke-width="3" stroke-linecap="round"/><circle cx="80" cy="92" r="2.3" fill="#58CC02"/><path d="M47 49Q49 43 57 43" stroke="#2A626B" stroke-width="3" stroke-linecap="round" fill="none"/>'
 eyes={
 'neutral': '<circle cx="64" cy="58" r="5" fill="'+MINT+'"/><circle cx="96" cy="58" r="5" fill="'+MINT+'"/>'+stroke('M72 72Q80 78 88 72',w=4),
 'welcome':stroke('M56 59Q64 48 72 59M88 59Q96 48 104 59')+stroke('M69 69Q80 83 91 69',w=4.5),
 'explain':'<circle cx="64" cy="58" r="5" fill="'+MINT+'"/><circle cx="96" cy="58" r="5" fill="'+MINT+'"/>'+stroke('M74 72Q80 76 86 72',w=4),
 'thinking':'<circle cx="67" cy="54" r="5" fill="'+MINT+'"/><circle cx="99" cy="54" r="5" fill="'+MINT+'"/>'+stroke('M73 73H84',w=4),
 'correct':stroke('M56 59Q64 48 72 59M88 59Q96 48 104 59')+'<path d="M68 68Q80 87 92 68Z" fill="'+MINT+'"/>',
 'encourage':stroke('M56 56Q64 51 72 56M88 56Q96 51 104 56',w=4)+stroke('M73 73Q80 78 87 73',w=3.7),
 'practice':stroke('M56 59Q64 50 72 59M88 59Q96 50 104 59')+stroke('M71 71Q80 81 89 71',w=4),
 'celebrate':stroke('M56 59Q64 48 72 59M88 59Q96 48 104 59')+'<path d="M67 67Q80 88 93 67Z" fill="'+MINT+'"/>',
 'achievement':stroke('M56 59Q64 48 72 59M88 59Q96 48 104 59')+stroke('M70 70Q80 83 90 70',w=4.5),
 'loading':'<circle cx="64" cy="62" r="4.5" fill="'+MINT+'"/><circle cx="80" cy="62" r="4.5" fill="'+MINT+'" opacity=".7"/><circle cx="96" cy="62" r="4.5" fill="'+MINT+'" opacity=".4"/>',
 'surprise':'<circle cx="64" cy="57" r="7" fill="'+MINT+'"/><circle cx="96" cy="57" r="7" fill="'+MINT+'"/><circle cx="80" cy="74" r="5" fill="'+MINT+'"/>',
 'rest':stroke('M57 61H71M89 61H103',w=4)+stroke('M73 73Q80 77 87 73',w=3.8)
 }[m]
 head+=eyes
 props=''
 if m=='thinking': props='<circle cx="137" cy="26" r="3.5" fill="'+BLUE+'"/><circle cx="145" cy="17" r="5" fill="'+BLUE+'"/><circle cx="150" cy="5" r="5.5" fill="'+BLUE+'"/>'
 if m=='correct': props='<circle cx="137" cy="24" r="14" fill="'+G+'"/>'+stroke('M130 24l5 5 9-10','#fff',4)
 if m in ('celebrate','achievement','surprise'):
  props='<path d="M16 28l3 7 8 2-8 2-3 7-3-7-8-2 8-2zM142 9l3 7 8 2-8 2-3 7-3-7-8-2 8-2z" fill="'+GOLD+'"/>'
  if m=='celebrate': props+='<path d="M9 77l6-7M144 63l6 5M20 12l-4-6M139 117l8 5" stroke="'+BLUE+'" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="105" r="4" fill="#CE82FF"/>'
  if m=='achievement': props+='<circle cx="128" cy="121" r="15" fill="#FFC800"/><path d="m128 111 3 6 7 .9-5 5 1 7-6-4-6 4 1-7-5-5 7-.9z" fill="#fff"/>'
 if m=='explain':props='<rect x="119" y="80" width="34" height="26" rx="5" fill="'+BLUE+'"/>'+stroke('M131 87l-6 6 6 6M141 87l6 6-6 6','#fff',2.5)
 if m=='practice':props='<rect x="112" y="105" width="37" height="29" rx="6" fill="'+BLUE+'"/>'+stroke('M120 113h21M120 120h17M120 127h12','#fff',2.4)
 if m=='encourage': props='<path d="M127 111c-8-11-21 1 0 14 21-13 8-25 0-14z" fill="'+BLUE+'"/>'
 vb='20 3 120 102' if head_only else '0 0 160 160'
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" fill="none" role="img" aria-label="{moods[m][0]}">'+('' if head_only else body)+head+('' if head_only else props)+'</svg>'
for m in moods: (A/(m+'.svg')).write_text(show(m))
(A/'logo.svg').write_text(show('neutral',True))
# Compile inline SVG source for browser UI, avoiding external fetches and keeping SVG independently exportable.
svgs={m:show(m) for m in moods};svgs['logo']=show('neutral',True)
(P/'js'/'mascot.js').write_text('window.mascotArt='+json.dumps(svgs,ensure_ascii=False,separators=(',',':'))+';\nwindow.mascotMoods='+json.dumps(moods,ensure_ascii=False)+';\n')
# preserve the existing prototype and change just the mascot placements.
c=P/'js'/'components.js'; t=c.read_text()
start=t.index('window.owl='); end=t.index('window.coin=',start)
t=t[:start]+'''window.robot=(mood='neutral',size='')=>{let key=mood==='happy'?'welcome':mood;return '<span class="robot mascot mascot--'+key+' '+size+'" data-mood="'+key+'" aria-hidden="true">'+(mascotArt[key]||mascotArt.neutral)+'</span>'};window.brand=()=>robot('logo','logo-robot')+'<span>lingo</span>';'''+t[end:]
s=t.index("window.robot=(mood='happy'"); e=t.index('window.progress=',s); t=t[:s]+t[e:]
c.write_text(t)
s=P/'js'/'screens.js'; t=s.read_text().replace("owl(false,'rail-owl')","robot('welcome','rail-robot')").replace("robot())+'<div class=\"cards\">","robot('practice'))+'<div class=\"cards\">").replace("robot())+'<div class=\"card profile-head\">","robot('achievement'))+'<div class=\"card profile-head\">"); s.write_text(t)
s=P/'js'/'app.js';t=s.read_text().replace('robot(\'happy\',\'big\')','robot(\'welcome\',\'big\')',1).replace("robot()+'<p class=\"bubble\">Un ciclo","robot('explain')+'<p class=\"bubble\">Un ciclo").replace("robot('thinking')+'<p class=\"bubble\">","robot(state.checked?(state.selected===0?'correct':'encourage'):'thinking')+'<p class=\"bubble\">").replace("robot('happy','big')","robot('celebrate','big')").replace('owl(false,"sidebar-owl")','robot("practice","sidebar-robot")')
s.write_text(t)
h=P/'index.html'; t=h.read_text().replace('<script src="js/components.js">','<script src="js/mascot.js"></script><script src="js/components.js">');h.write_text(t)
(P/'css'/'mascot.css').write_text('''/* Shared mascot, accessible and economical motion. */ 
.mascot{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;overflow:visible}.mascot svg{width:100%;height:100%;display:block;overflow:visible}.logo-robot{width:38px;height:34px}.rail-robot{width:76px;height:76px}.sidebar-robot{width:65px;height:65px}.mascot--welcome,.mascot--practice,.mascot--loading{animation:mascot-float 3.2s ease-in-out infinite}.mascot--correct,.mascot--surprise{animation:mascot-pop 450ms ease-out}.mascot--celebrate,.mascot--achievement{animation:mascot-celebrate 700ms ease-out}.mascot--encourage{animation:mascot-support 500ms ease-out}@keyframes mascot-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes mascot-pop{0%{transform:scale(.88)}65%{transform:scale(1.07)}100%{transform:scale(1)}}@keyframes mascot-celebrate{0%,100%{transform:translateY(0)}35%{transform:translateY(-9px) scale(1.06)}70%{transform:translateY(-2px)}}@keyframes mascot-support{0%,100%{transform:rotate(0)}45%{transform:rotate(-5deg)}}@media(max-width:700px){.brand-mobile .logo-robot{width:30px;height:28px}.rail-robot{width:62px;height:62px}}@media(prefers-reduced-motion:reduce){.mascot{animation:none!important}}.reduced .mascot{animation:none!important}
''')
h.write_text(h.read_text().replace('</head>','<link rel="stylesheet" href="css/mascot.css"></head>'))
# Static gallery uses actual assets, not approximations.
cards=''.join(f'<article><div class="art"><span class="mascot mascot--{m}">{svgs[m]}</span></div><h3>{n}</h3><p>{d}</p></article>' for m,(n,d,a) in moods.items())
gallery=f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lingo Educativo · Mascota</title><style>
*{{box-sizing:border-box}}body{{margin:0;background:#f7f9f8;color:#334155;font-family:Nunito,Arial,sans-serif}}main{{max-width:1200px;margin:auto;padding:34px}}header{{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:25px}}.brand{{display:flex;align-items:center;gap:10px;font-size:34px;font-weight:900;color:#58CC02;letter-spacing:-2px}}.brand svg{{width:54px;height:49px}}h1{{font-size:27px;margin:8px 0}}p{{font-size:14px;line-height:1.4;margin:0;color:#64748b}}.tag{{background:#e3f9d1;color:#398900;border-radius:30px;padding:9px 14px;font-size:12px;font-weight:800;white-space:nowrap}}.grid{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}}article{{background:white;border:2px solid #e5e5e5;border-radius:18px;padding:15px;min-height:205px;text-align:center}}.art{{height:128px;display:grid;place-items:center}}.art .mascot{{width:128px;height:128px;display:block}}.mascot svg{{width:100%;height:100%;display:block}}h3{{margin:7px 0;font-size:16px;color:#374151}}footer{{display:flex;align-items:center;justify-content:space-between;font-size:13px;gap:12px;margin-top:20px;color:#6b7280}}.swatches{{display:flex;gap:7px}}.swatches i{{width:23px;height:23px;border-radius:7px}}@media(max-width:750px){{main{{padding:20px}}.grid{{grid-template-columns:repeat(2,1fr)}}header{{display:block}}.tag{{display:inline-block;margin-top:12px}}}}@media(max-width:360px){{.grid{{grid-template-columns:1fr}}}}
</style></head><body><main><header><div><div class="brand">{svgs['logo']}lingo</div><h1>Mascota de Lingo Educativo</h1><p>Una sola identidad · 12 estados visuales · SVG reutilizable</p></div><span class="tag">RECURSOS PARA EL CÓDIGO · V5</span></header><section class="grid">{cards}</section><footer><span>Diseño basado en el robot E00. Blanco perla, verde Lingo, celeste, amarillo y violeta.</span><div class="swatches">{''.join(f'<i style="background:{v}"></i>' for v in ['#F3F7F7',G,BLUE,GOLD,'#CE82FF',SCREEN])}</div></footer></main></body></html>'''
(ROOT/'Lingo_Mascota_Catalogo.html').write_text(gallery)
(P/'mascota.html').write_text(gallery)
# offline all-in-one screenshot/preview build, no external dependencies.
html=h.read_text()
import re
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (P/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (P/m[1]).read_text()+'</script>',html)
(ROOT/'Lingo_Educativo_Maqueta_V5.html').write_text(html)
