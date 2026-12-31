'use strict';
const $=id=>document.getElementById(id);
const icons=id=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">'+lingoArt[id]+'</svg>';
const robot=m=>'<span class="mascot mascot--'+m+'">'+mascotArt[m]+'</span>';
const topic=[
 {title:'Condiciones',subtitle:'Comparadores',art:'decision',section:0},
 {title:'Introducción a ciclos',subtitle:'Conceptos básicos',art:'reading',section:0},
 {title:'FOR',subtitle:'Repeticiones definidas',art:'count',section:1},
 {title:'WHILE',subtitle:'Condición antes',art:'checkFirst',section:1},
 {title:'DO WHILE',subtitle:'Condición después',art:'checkLast',section:1},
 {title:'Comparación',subtitle:'Elige el ciclo',art:'compare',section:2},
 {title:'Reto integrador',subtitle:'Ponlo en práctica',art:'challenge',section:2},
 {title:'Unidad completada',subtitle:'Reconocimiento',art:'trophy',section:2}
];
const groups=[{label:'Fundamentos',color:'green',sign:'#64a142',soft:'#e4f4d4',track:'#b7dd9e',bright:'#67c51b'},{label:'Ciclos',color:'blue',sign:'#2d98c5',soft:'#e5f4fb',track:'#a8d9ee',bright:'#1cb0f6'},{label:'Reto y repaso',color:'violet',sign:'#a26ec1',soft:'#f2e9fb',track:'#dcc4ef',bright:'#ba7ae9'}];
const maps={
 classic:{title:'Sendero clásico',x:[50,38,49,62,51,37,48,60],side:['right','left','right','right','left','left','right','left']},
 stations:{title:'Estaciones de aprendizaje',x:[37,59,39,59,39,59,39,59],side:['left','right','left','right','left','right','left','right']},
 circuit:{title:'Circuito de código',x:[34,62,43,65,34,63,38,58],side:['right','right','left','right','left','right','left','right']},
 islands:{title:'Islas de conocimiento',x:[41,59,41,59,42,59,42,61],side:['left','right','left','right','left','right','left','right']}
};
let ys=[],H=0,signYs=[],compact=false;
function layout(w,v){
 compact=w<490;
 ys=compact?[115,251,433,569,705,887,1023,1159]:[112,236,414,538,662,840,964,1088];
 signYs=compact?[15,333,787]:[16,315,741];
 H=ys[7]+(compact?94:83);
 const x=v===maps.classic?[35,64,37,66,36,63,35,64]:
 v===maps.stations?[31,69,31,69,31,69,31,69]:
 v===maps.circuit?[31,69,31,69,31,69,31,69]:
 [32,68,32,68,32,68,32,68];
 return {...v,x:compact?[30,70,30,70,30,70,30,70]:x,side:x.map(t=>t<50?'right':'left')};
}
let variant='classic',done=2,showStages=false;
$('brand').innerHTML=mascotArt.logo+'<span>lingo</span>';
const nav=['learn','practice','profile','settings'].map((id,i)=>'<div class="nav-link '+(i===0?'current':'')+'">'+icons(id)+'<span>'+['Aprender','Practicar','Perfil','Ajustes'][i]+'</span></div>').join('');
$('nav').innerHTML=nav;$('mobile').innerHTML=nav;$('stats').innerHTML='<span>'+icons('flame')+' 3</span><span>'+icons('xp')+' 120 XP</span><span class="group-text">5.º A</span>';
$('daily').innerHTML='<div class="daily">'+icons('xp')+'<div class="daily-line">Gana 50 XP<div class="bar"><i style="width:40%"></i></div></div></div><div class="daily">'+icons('trophy')+'<div class="daily-line">Completa 3 lecciones<div class="bar"><i id="daily-fill" style="width:66%"></i></div></div></div>';
$('tip').innerHTML=robot('welcome')+'<div><h2>¡Vamos juntos!</h2><p>Un concepto a la vez.</p></div>';
$('variants').innerHTML=Object.entries(maps).map(([k,m],i)=>'<button data-map="'+k+'" aria-pressed="false">'+(i+1)+' · '+m.title+'</button>').join('');
const ellipse=(cx,cy,rx,ry,fill,extra='')=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" '+extra+'/>';
const circle=(cx,cy,r,fill,extra='')=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const path=(d,stroke,w,fill='none',extra='')=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
function labelSide(v,i,w){return v.x[i]<50?'right':'left'}
function botSpot(v,n,w){let i=topic[Math.min(n,7)].section;return [compact?82:86,signYs[i]+(compact&&i===2?16:29)]}
function render(previous=null){
 const map=$('map');map.className='map '+variant+(previous!==null?' trace-new':'');
 let w=map.clientWidth||600;const v=layout(w,maps[variant]);map.classList.toggle('compact',compact);map.style.height=H+'px';
 $('variants').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.map===variant)));
 const pct=Math.round(Math.min(done,7)/7*100);$('progress-copy').textContent='Has completado '+Math.min(done,7)+' de 7 lecciones.';$('progress-fill').style.width=pct+'%';$('progress-fill').parentElement.setAttribute('aria-valuenow',pct);$('progress-pct').textContent=pct+'% de la unidad';$('daily-fill').style.width=Math.min(100,done/3*100)+'%';
 let sections=groups.map((g,i)=>'<span class="section-sign" style="--sy:'+signYs[i]+'px;--sign:'+g.sign+'"><span class="section-number">'+(i+1)+'</span>'+g.label+'</span>').join('');
 let stops=topic.map((n,i)=>{
  let state=i===7?(done===7?'done':'future'):(i<done?'done':i===done?'current':'future'),color=i===7?'gold':groups[n.section].color,status=state==='done'?'Completado':state==='current'?'Lección actual':'Próximo';
  return '<div class="stop '+state+(i===previous?' just-done':'')+'" style="--x:'+v.x[i]+'%;--y:'+ys[i]+'px;--shift:'+(i===0?0:Math.sign(v.x[i]-v.x[i-1])*37)+'px">'+(state==='current'?'<span class="start '+(labelSide(v,i,w)==='left'?'start-left':'start-right')+'">EMPEZAR</span>':'')+podium(n.art,color,state,n.title+' · '+status,'data-node="'+i+'"')+'<span class="node-label '+(labelSide(v,i,w)==='left'?'left':'')+'"><strong>'+n.title+'</strong><small>'+(state==='current'?'Disponible ahora':n.subtitle)+'</small></span></div>';
 }).join('');
 let [bx,by]=botSpot(v,done,w),[ox,oy]=botSpot(v,previous===null?done:previous,w);
 map.innerHTML=mapArt(w,v,previous)+sections+stops+'<div class="guide-bot '+(previous!==null?'moved':'')+'" style="--bx:'+bx+'%;--by:'+by+'px;--dx:'+((ox-bx)*w/100)+'px;--dy:'+(oy-by)+'px">'+robot(done>=7?'celebrate':previous!==null?'correct':'welcome')+'<div class="bubble">'+(done>=7?'¡Lo lograste!':previous!==null?'¡Muy bien!':'¡Vamos!')+'</div></div>';
}
function stages(){showStages=true;$('route-view').classList.add('stage-hidden');$('stage-view').classList.remove('stage-hidden');$('stage-view').innerHTML='<button class="stage-back" id="return">← Regresar</button>'+[
 ['Fundamentos de programación','Aprende a pensar paso a paso.','welcome','Estructuras repetitivas · 1 sección de ejemplo',true],
 ['Programación estructurada','Pasa de las ideas al código.','thinking','Contenido por definir',false],
 ['Aplicaciones y proyectos','Resuelve un reto completo.','achievement','Contenido por definir',false]
 ].map((s,i)=>'<article class="stage-card '+(s[4]?'active':'')+'"><div><h2>Etapa '+(i+1)+'</h2><p><b>'+s[0]+'</b></p><p>'+s[3]+'</p>'+(s[4]?'<div class="bar"><i style="width:'+Math.round(done/7*100)+'%"></i></div><p>'+Math.round(done/7*100)+'% de la sección piloto</p>':'')+'<button class="stage-btn" data-stage="'+i+'">'+(s[4]?'CONTINUAR':'VISTA PREVIA')+'</button></div><div class="stage-character"><div class="stage-speech">'+s[1]+'</div>'+robot(s[2])+'</div></article>').join('');$('return').focus()}
function route(){showStages=false;$('stage-view').classList.add('stage-hidden');$('route-view').classList.remove('stage-hidden');render()}
function pop(i){let n=topic[i],state=i<done?'done':i===done?'current':'future',color=i===7?'gold':groups[n.section].color;
 $('popup').innerHTML='<section role="dialog" aria-label="'+n.title+'" class="popup"><button class="close" aria-label="Cerrar">×</button><div class="pop-head">'+podium(n.art,color,state,n.title)+'<div><h2>'+n.title+'</h2><p>'+(i===7?(done>=7?'¡Has completado este recorrido!':'Completa las lecciones para conseguir este logro.'):state==='done'?'Ya completaste esta lección. Puedes volver a practicar.':state==='future'?'Siguiente parada del recorrido.':n.subtitle+' · lección de ejemplo.')+'</p></div></div>'+(state==='current'&&i<7?'<button class="action" id="complete">Simular lección completada</button>':'')+'</section>';$('popup').querySelector('.close').focus();
}
function simplePop(title,description,mood='explain'){$('popup').innerHTML='<section role="dialog" aria-label="'+title+'" class="popup"><button class="close" aria-label="Cerrar">×</button><div class="pop-head">'+robot(mood)+'<div><h2>'+title+'</h2><p>'+description+'</p></div></div></section>'}
$('variants').onclick=e=>{let b=e.target.closest('[data-map]');if(b){variant=b.dataset.map;if(showStages)route();else render();$('popup').innerHTML=''}};
$('map').onclick=e=>{let b=e.target.closest('[data-node]');if(b)pop(+b.dataset.node)};
$('guide').onclick=()=>simplePop('Guía de esta sección','Condiciones, introducción a los ciclos, FOR, WHILE, DO WHILE y reto integrador. En el producto, el docente podrá definir y publicar la guía.');
$('stages').onclick=stages;
$('stage-view').onclick=e=>{if(e.target.closest('#return,[data-stage="0"]'))route();else if(e.target.closest('[data-stage]'))simplePop('Etapa de ejemplo','Esta tarjeta representa una etapa futura definida por el docente. No es contenido creado ni publicado.','thinking')};
$('popup').onclick=e=>{if(e.target.closest('.close'))$('popup').innerHTML='';if(e.target.closest('#complete')){let previous=done;done=Math.min(7,done+1);$('popup').innerHTML='';render(previous);if(topic[done].section!==topic[previous].section){$('toast').innerHTML='<div class="section-toast" role="status">¡Nuevo bloque!<span>'+groups[topic[done].section].label+'</span></div>';setTimeout(()=>$('toast').innerHTML='',2900)}}};
$('reset').onclick=()=>{done=2;$('popup').innerHTML='';$('toast').innerHTML='';route()};
$('reduced').onchange=e=>document.documentElement.classList.toggle('reduced',e.target.checked);
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('popup').innerHTML=''});
$('student').onclick=()=>{document.documentElement.classList.add('student-preview');$('exit-preview').hidden=false;render()};
$('exit-preview').onclick=()=>{document.documentElement.classList.remove('student-preview');$('exit-preview').hidden=true;render()};
if(new URLSearchParams(location.search).has('student')){document.documentElement.classList.add('student-preview');$('exit-preview').hidden=true}
let requested=new URLSearchParams(location.search).get('map');if(Object.hasOwn(maps,requested))variant=requested;
let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!showStages)render()},100)});
render();
