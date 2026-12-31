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
const ys=[76,177,277,378,479,584,685,786],H=867,signYs=[6,219,530];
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
function bush(x,y,size=1,color='#C7E6A7'){return '<g transform="translate('+x+' '+y+') scale('+size+')">'+ellipse(0,11,19,6,'#dce8d5')+'<path d="M-18 8Q-20-4-9-6Q-5-21 7-13Q18-18 21-5Q29 9 14 10H-9Z" fill="'+color+'"/><path d="M-12 -2q5-6 10-4" fill="none" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/></g>'}
function tree(x,y,size=1,color='#A9D98D'){return '<g transform="translate('+x+' '+y+') scale('+size+')">'+ellipse(0,19,17,5,'#adc7b6','opacity=".24"')+'<rect x="-3" y="-1" width="7" height="21" rx="2.5" fill="#BC9F7C"/><path d="M-20 5Q-24-6-13-12Q-15-24 0-28Q15-28 18-14Q30-8 20 4Q14 15 0 12Q-13 14-20 5Z" fill="'+color+'"/><path d="M-12 -12Q-10-21 0-22" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g>'}
function sparkle(x,y,color){return '<path class="tiny-spark" d="M'+x+' '+(y-6)+'l2 4 5 2-5 2-2 4-2-4-5-2 5-2Z" fill="'+color+'"/>'}
function classicDecor(w){return '<path d="M0 42Q'+(w*.18)+' -4 '+(w*.28)+' 44T'+(w*.55)+' 51Q'+(w*.82)+' -5 '+w+' 25V0H0Z" fill="#f3f9ed"/><path d="M0 236Q'+(w*.12)+' 201 '+(w*.22)+' 248T'+(w*.15)+' 369Q'+(w*.07)+' 407 0 392Z" fill="#F0F7EC"/><path d="M'+w+' 380Q'+(w*.86)+' 360 '+(w*.81)+' 417T'+w+' 527Z" fill="#eff7eb"/><path d="M0 730Q'+(w*.13)+' 690 '+(w*.23)+' 736T'+(w*.42)+' 799L'+(w*.46)+' 846H0Z" fill="#f2f7ec"/>'+[tree(w*.12,97,.9),bush(w*.84,107,.85),bush(w*.08,349,.65),tree(w*.88,449,.7),bush(w*.84,668,.8),tree(w*.13,782,.75)].join('')}
function stationDecor(w){return groups.map((g,i)=>{let y=[0,217,531][i],h=[215,312,333][i];return '<rect x="4" y="'+y+'" width="'+(w-8)+'" height="'+h+'" rx="23" fill="'+g.soft+'" opacity=".53"/><rect x="'+(w-7)+'" y="'+(y+23)+'" width="4" height="'+(h-46)+'" rx="2" fill="'+g.track+'"/>'}).join('')}
function chip(x,y,w=45,h=34){let pins='';for(let i=0;i<4;i++){let p=x+5+i*(w-10)/3;pins+='<rect x="'+(p-2)+'" y="'+(y-7)+'" width="4" height="9" rx="1" fill="#ccae73"/><rect x="'+(p-2)+'" y="'+(y+h-2)+'" width="4" height="9" rx="1" fill="#ccae73"/>'}return pins+'<rect x="'+x+'" y="'+(y+2)+'" width="'+w+'" height="'+h+'" rx="5" fill="#a8c8be"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="#82aaa0"/><rect x="'+(x+5)+'" y="'+(y+5)+'" width="'+(w-10)+'" height="'+(h-10)+'" rx="3" fill="#9ebfb6"/><circle cx="'+(x+8)+'" cy="'+(y+8)+'" r="2" fill="#d8e7df"/>'}
function pcbDecor(w){let d='';for(let i=0;i<6;i++){let y=38+i*134,lx=13+(i%3)*11,rx=w-12-(i%3)*12;d+=path('M'+lx+' '+y+'v38l13 13v28','#bfdbce',2)+circle(lx,y,4,'#cfaf79')+circle(lx,y,1.6,'#eaf6ef')+path('M'+rx+' '+(y+14)+'v40l-12 12v20','#bfdbce',2)+circle(rx,y+14,4,'#cfaf79')+circle(rx,y+14,1.6,'#eaf6ef')}
 d+=chip(28,132,34,28)+chip(w-62,347,34,30)+chip(26,626,36,30);
 for(let i=0;i<3;i++){let x=30+i*8,y=145+i*11;d+=path('M'+x+' '+y+'l-9 9v33l12 12','#b4d1c3',1.5)+circle(x+3,y+54,2.9,'#cbb078');let rx=w-33-i*8,ry=361+i*10;d+=path('M'+rx+' '+ry+'l11 11v31l-13 13','#accbbd',1.5)+circle(rx-2,ry+55,2.9,'#cbb078')}
 
 return '<rect x="5" y="5" width="'+(w-10)+'" height="836" rx="18" fill="none" stroke="#b5d8cc" stroke-width="1.2" stroke-dasharray="3 8"/>'+d+[circle(15,16,6,'#a4bcb1'),circle(15,16,3,'#e9f6f1'),circle(w-15,16,6,'#a4bcb1'),circle(w-15,16,3,'#e9f6f1'),circle(15,830,6,'#a4bcb1'),circle(w-15,830,6,'#a4bcb1')].join('')}
function islandShape(w,y,h,col,side){let d='M'+(w*.13)+' '+(y+18)+' Q'+(w*.3)+' '+(y-4)+' '+(w*.5)+' '+(y+8)+' T'+(w*.86)+' '+(y+14)+' Q'+(w*.96)+' '+(y+28)+' '+(w*.95)+' '+(y+h*.45)+' Q'+(w*.92)+' '+(y+h*.78)+' '+(w*.81)+' '+(y+h*.88)+' Q'+(w*.62)+' '+(y+h)+' '+(w*.39)+' '+(y+h*.94)+' T'+(w*.1)+' '+(y+h*.76)+' Q'+(w*.03)+' '+(y+h*.56)+' '+(w*.06)+' '+(y+h*.33)+' T'+(w*.13)+' '+(y+18)+'Z';
 return '<path d="'+d+'" fill="#91c7da" opacity=".28" transform="translate(0 17)"/><path d="'+d+'" fill="'+side+'" transform="translate(0 12)"/><path d="'+d+'" fill="'+col+'" stroke="#ffffff" stroke-opacity=".65" stroke-width="2"/>'}
function islandDecor(w){return islandShape(w,13,217,'#D8F1BC','#9ECC87')+islandShape(w,238,301,'#D5EFE6','#A6CFC0')+islandShape(w,554,286,'#EADDF5','#C7B1DB')+tree(w*.14,107,.7,'#9DD380')+bush(w*.86,150,.58)+tree(w*.86,320,.66,'#AECFCE')+bush(w*.13,449,.65,'#B2DCBB')+tree(w*.12,659,.65,'#CAADDF')+bush(w*.86,746,.62,'#D2C2E9')+path('M'+(w*.08)+' 217q15 -5 30 0t30 0','#b8e4f3',3)+path('M'+(w*.74)+' 534q14 -5 29 0t28 0','#b8e4f3',3)}
function curve(x1,y1,x2,y2,mode){if(mode==='stations')return 'M'+x1+' '+y1+'L'+x1+' '+(y1+19)+'L'+x2+' '+(y2-19)+'L'+x2+' '+y2;if(mode==='circuit'){let m=(y1+y2)/2,s=Math.sign(x2-x1),k=Math.min(20,Math.abs(x2-x1)/4);return 'M'+x1+' '+y1+'V'+(m-k)+'l'+(s*k)+' '+k+'H'+(x2-s*k)+'l'+(s*k)+' '+k+'V'+y2}return 'M'+x1+' '+y1+'C'+x1+' '+(y1+(y2-y1)*.61)+' '+x2+' '+(y2-(y2-y1)*.61)+' '+x2+' '+y2}
function mapArt(w,v,previous){const deco=variant==='classic'?classicDecor(w):variant==='stations'?stationDecor(w):variant==='circuit'?pcbDecor(w):islandDecor(w);let lines='';for(let i=0;i<7;i++){let d=curve(v.x[i]/100*w,ys[i],v.x[i+1]/100*w,ys[i+1],variant);let g=groups[topic[i+1].section],completed=i<done,bridge=topic[i].section!==topic[i+1].section;
 if(variant==='classic'){lines+=path(d,'#e2eada',18)+path(d,'#f6f5e8',13);if(completed)lines+=path(d,'#aedb7d',8,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"')}
 if(variant==='stations'){lines+=path(d,g.track,12)+path(d,'#fff',2.5,'none','opacity=".82"');if(completed)lines+=path(d,g.bright,9,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"')}
 if(variant==='circuit'){lines+=path(d,'#97b9a9',13)+path(d,'#d8bb83',9)+path(d,'#f6e9c6',2.3);if(completed)lines+=path(d,'#58cc02',8,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"')}
 if(variant==='islands'){lines+=path(d,bridge?'#a1825f':'#c2cfac',bridge?23:16)+path(d,bridge?'#d8bd92':'#f5f1dc',bridge?18:11);if(bridge)lines+=path(d,'#af936a',2,'none','stroke-dasharray="2 8" opacity=".65"');if(completed)lines+=path(d,'#8dc957',5,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"')}
 }
 return '<svg class="map-bg" viewBox="0 0 '+w+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'+deco+lines+'</svg>';
}
function labelSide(v,i,w){let s=v.side[i],x=v.x[i]*w/100,need=w<440?139:202;if(s==='left'&&x<need)s='right';if(s==='right'&&w-x<need)s='left';return s}
function botSpot(v,n,w){let i=Math.min(n,7),s=labelSide(v,i,w),x=s==='left'?82:17;if(variant==='circuit')x=s==='left'?79:20;return [x,ys[i]+(w<440?26:8)]}
function render(previous=null){
 const v=maps[variant],map=$('map');map.className='map '+variant+(previous!==null?' trace-new':'');
 let w=map.clientWidth||600;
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
let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!showStages)render()},100)});
render();
