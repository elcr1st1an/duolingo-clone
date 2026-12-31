'use strict';
const icons={
 code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',book:'<path d="M4 19V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M13 5a2 2 0 0 1 2-2h5v16h-5a2 2 0 0 0-2 2z"/>', loop:'<path d="M20 8a8 8 0 1 0 0 8M20 3v6h-6M4 21v-6h6"/>', compare:'<path d="M4 8h16m-4-4 4 4-4 4M20 16H4m4-4-4 4 4 4"/>', check:'<path d="m5 12 4 4 10-10"/>', star:'<path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" fill="currentColor" stroke="none"/>', flag:'<path d="M5 21V4m0 0c5-3 8 4 14 0v10c-6 4-9-4-14 0" fill="none"/>', trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0V4Zm0 2H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 0v6m-5 1h10"/>', key:'<path d="M8 12h12m-3-3v6m-3-3v4M8 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/>', bolt:'<path d="M13 3 4 14h7l-1 7 10-12h-7z" fill="currentColor" stroke="none"/>', braces:'<path d="M9 3H7a2 2 0 0 0-2 2v4l-2 3 2 3v4a2 2 0 0 0 2 2h2m6-18h2a2 2 0 0 1 2 2v4l2 3-2 3v4a2 2 0 0 1-2 2h-2"/>'
};
const svg=(id)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[id]||icons.star)+'</svg>';
const art=id=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">'+lingoArt[id]+'</svg>';
const robot=(mood)=>'<span class="mascot mascot--'+mood+'">'+mascotArt[mood]+'</span>';
const lessons=[
 {name:'Condiciones',detail:'Comparaciones',icon:'compare',segment:'base'},
 {name:'Introducción a ciclos',detail:'Conceptos básicos',icon:'book',segment:'base'},
 {name:'FOR',detail:'Repeticiones definidas',icon:'code',segment:'ciclos'},
 {name:'WHILE',detail:'Condición al inicio',icon:'loop',segment:'ciclos'},
 {name:'DO WHILE',detail:'Condición al final',icon:'loop',segment:'ciclos'},
 {name:'Comparación',detail:'Elige el ciclo adecuado',icon:'compare',segment:'reto'},
 {name:'Reto integrador',detail:'Ponlo en práctica',icon:'flag',segment:'reto'},
 {name:'Unidad completada',detail:'Reconocimiento',icon:'trophy',segment:'reto'}
];
const variants={
 classic:{name:'Sendero clásico',desc:'La silueta Duolingo de siempre, con conexiones suaves, etiquetas claras y el robot que te espera en la próxima lección.',x:[48,38,48,61,51,37,48,60],y:[52,136,220,304,388,472,556,640],sides:['right','left','right','right','left','left','right','left'],bot:[23,220],color:'#c3e7a9',active:'#72d32d'},
 stations:{name:'Estaciones de aprendizaje',desc:'Tres estaciones distinguen los fundamentos, los ciclos y el reto. Cada transición cambia de color, manteniendo los discos originales.',x:[44,58,39,51,64,41,54,64],y:[62,139,236,313,390,488,565,642],sides:['left','right','left','right','right','left','right','right'],bot:[76,220],color:'#cedeeb',active:'#79d333'},
 circuit:{name:'Circuito de código',desc:'Una ruta de conexiones y pulsos inspirada en programación. El avance ilumina el circuito, sin fondo oscuro ni exceso de elementos.',x:[34,61,34,61,34,61,34,61],y:[54,136,218,300,382,464,546,628],sides:['left','right','right','right','left','right','left','right'],bot:[72,215],color:'#c7dce7',active:'#62ca32'},
 islands:{name:'Islas de conocimiento',desc:'Pequeñas plataformas con relieve y puentes de puntos. El robot acompaña la aventura; los colores cambian al seguir al siguiente bloque.',x:[42,60,40,59,46,35,53,65],y:[62,145,228,311,394,477,560,643],sides:['left','right','right','right','left','left','right','left'],bot:[16,225],color:'#d3e7ee',active:'#74cc39'}
};
let selected='classic',done=2;
const $$=id=>document.getElementById(id);
function nav(){return ['learn','practice','profile','settings'].map((id,i)=>'<div class="nav-item '+(!i?'on':'')+'">'+art(id)+'<span>'+['Aprender','Practicar','Perfil','Ajustes'][i]+'</span></div>').join('')}
$$('logo').innerHTML=mascotArt.logo+'<span>lingo</span>';$$('nav').innerHTML=nav();$$('mobile-nav').innerHTML=nav();$$('course-icon').innerHTML=svg('code');$$('guide').innerHTML=svg('book')+' GUÍA';$$('stats').innerHTML='<span class="stat">'+art('flame')+' 3</span><span class="stat xp">'+art('xp')+' 120 XP</span><span class="stat group">5.º A</span>';$$('tip').innerHTML=robot('welcome')+'<div><h2>¡Vamos juntos!</h2><p>Un concepto a la vez. Tú puedes.</p></div>';
$$('variants').innerHTML=Object.entries(variants).map(([id,v],i)=>'<button class="variant" data-id="'+id+'" aria-pressed="false">'+(i+1)+' · '+v.name+'</button>').join('');
function spanPath(v,i,width,kind){let x1=v.x[i]*width/100,y1=v.y[i],x2=v.x[i+1]*width/100,y2=v.y[i+1];if(kind==='circuit'){let mid=(y1+y2)/2;return 'M'+x1+' '+y1+' V'+(mid-10)+' Q'+x1+' '+mid+' '+(x1+Math.sign(x2-x1)*10)+' '+mid+' H'+(x2-Math.sign(x2-x1)*10)+' Q'+x2+' '+mid+' '+x2+' '+(mid+10)+' V'+y2}return 'M'+x1+' '+y1+' C'+x1+' '+(y1+(y2-y1)*.6)+' '+x2+' '+(y2-(y2-y1)*.6)+' '+x2+' '+y2}
function path(v,width){return '<svg class="path-svg" viewBox="0 0 '+width+' 704" preserveAspectRatio="none" aria-hidden="true">'+v.x.slice(0,-1).map((_,i)=>{let d=spanPath(v,i,width,selected),completed=i<done;let base=selected==='islands'?'<path d="'+d+'" stroke="#d0e5ee" stroke-width="5" stroke-linecap="round" fill="none" stroke-dasharray="2 11"/>':selected==='circuit'?'<path d="'+d+'" stroke="#c9dce8" stroke-width="9" stroke-linecap="round" fill="none"/><path d="'+d+'" stroke="#faffff" stroke-width="4" stroke-linecap="round" fill="none"/>':'<path d="'+d+'" stroke="'+v.color+'" stroke-width="5" fill="none" stroke-linecap="round" '+(selected==='classic'?'stroke-dasharray="2 10"':'')+'/>';return base+(completed?'<path class="flow-light" d="'+d+'" stroke="'+v.active+'" stroke-width="'+(selected==='circuit'?5:6)+'" stroke-linecap="round" fill="none" opacity=".9"/>':'')}).join('')+'</svg>'}
function deco(x,y,id,decor,accent,turn){return '<span class="decor" style="--dx:'+x+'%;--dy:'+y+'px;--decor:'+decor+';--accent:'+accent+';--turn:'+turn+'deg">'+svg(id)+'</span>'}
function signs(){
 if(selected==='stations')return '<div class="zone" style="--zy:4px;--zh:180px;--zt:#f4fbec;--zb:#e5f1d7"></div><div class="zone" style="--zy:192px;--zh:224px;--zt:#f0faff;--zb:#dceff8"></div><div class="zone" style="--zy:440px;--zh:248px;--zt:#fbf5ff;--zb:#eee0f9"></div><span class="sign" style="--y:14px;color:#80b44e">01 · Fundamentos</span><span class="sign" style="--y:201px;color:#6caad0">02 · Ciclos</span><span class="sign" style="--y:449px;color:#b08bd2">03 · Reto y repaso</span>';
 if(selected==='circuit')return '<span class="sign" style="--y:7px">ENTRADA</span><span class="sign mid" style="--y:364px">BLOQUE 02</span><span class="sign" style="--y:680px">SALIDA</span>'+deco(76,70,'bolt','#e8f7fb','#80bfd6',8)+deco(11,276,'braces','#e5f3fb','#87b8d1',-7)+deco(77,442,'code','#e9f5f0','#88bda3',9);
 if(selected==='islands')return '<span class="sign" style="--y:8px;color:#a2bd99">Fundamentos</span><span class="sign" style="--y:195px;color:#6bb8cc">Ciclos</span><span class="sign reto" style="--y:438px;color:#b08bd2">Reto</span>'+deco(80,30,'book','#dff4fd','#8bc3dd',-13)+deco(8,335,'braces','#e7f4dd','#a5ca7d',8)+deco(80,492,'flag','#f4e8fc','#cba4e7',8);
 return '<span class="sign" style="--y:15px">Fundamentos</span><span class="sign" style="--y:190px">Ciclos</span><span class="sign reto" style="--y:449px">Reto</span>'+deco(77,42,'book','#f2fae9','#b8d69d',10)+deco(15,362,'code','#eaf8fa','#b1dbe5',-9)+deco(84,503,'flag','#f6effb','#cdb2e9',8);
}
function render(previous=null){
 let v=variants[selected],root=$$('route');root.className='route '+selected;let width=root.clientWidth||560;
 const bot=(n)=>[width<440?(v.x[Math.min(n,7)]>55?84:15):(n===2?v.bot[0]:(v.x[Math.min(n,7)]<50?81:17)),n===2?v.bot[1]:v.y[Math.min(n,7)]];
 const [mx,my]=bot(done),[oldX,oldY]=bot(previous===null?done:previous),moved=previous!==null&&done!==previous;
 const between=moved&&lessons[previous].segment!==lessons[done].segment;if(moved)root.classList.add('advancing');
 $$('variants').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===selected)));
 $$('route-name').textContent=v.name;$$('route-count').textContent=Math.min(done,7)+' de 7 lecciones';$$('concept-title').textContent='Idea visual · '+v.name;$$('concept-copy').textContent=v.desc;$$('progress-copy').textContent='Has completado '+Math.min(done,7)+' de 7 lecciones.';let pct=Math.round(Math.min(done,7)/7*100);$$('progress-fill').style.width=pct+'%';$$('progress-pct').textContent=pct+'% de la unidad';$$('progress-fill').parentElement.setAttribute('aria-valuenow',pct);
 root.innerHTML=signs()+path(v,width)+lessons.map((l,i)=>{
  let side=v.sides[i];if(width<440){const left=v.x[i]*width/100,right=width-left;if(side==='left'&&left<135)side='right';if(side==='right'&&right<135)side='left'}let state=i===7?'final':i<done?'done':i===done?'current':'future',ic=i<done&&i!==7?'check':i===done&&i!==7?'star':l.icon;
  return '<div class="waypoint '+state+(moved&&i===previous?' last-completed':'')+'" data-segment="'+l.segment+'" style="--x:'+v.x[i]+'%;--y:'+v.y[i]+'px;--i:'+i+'">'+(selected==='islands'?'<div class="island-base"><i class="island-bottom"></i><i class="island-top"></i></div>':'')+(state==='current'?'<div class="ring"></div><div class="callout">EMPEZAR</div>':'')+'<button class="disc" data-node="'+i+'" aria-label="'+l.name+' · '+(state==='done'?'Completado':state==='current'?'Lección actual':state==='future'?'Próxima lección':'Meta de la unidad')+'"><span class="rim"></span><span class="face">'+svg(ic)+'</span></button><span class="label '+(side==='left'?'left':'')+'"><b>'+l.name+'</b><small>'+(state==='current'?'Disponible ahora':l.detail)+'</small></span></div>'
 }).join('')+'<div class="guidebot '+(moved?'moved':'')+'" style="--mx:'+mx+'%;--my:'+my+'px;--move-x:'+((oldX-mx)*width/100)+'px;--move-y:'+(oldY-my)+'px">'+robot(done>=7?'celebrate':moved?'correct':'welcome')+'<span class="speech">'+(done>=7?'¡Lo lograste!':moved?'¡Muy bien!':'¡Vamos!')+'</span></div>'+
 (between?'<div class="section-toast" role="status">'+svg('star')+'<div><b>¡Nuevo bloque!</b><span>'+({base:'Fundamentos',ciclos:'Ciclos',reto:'Reto y repaso'}[lessons[done].segment])+'</span></div></div>':'');
}
function popup(i){let l=lessons[i],state=i<done?'done':i===done?'current':'future',final=i===7;
 $$('popup-root').innerHTML='<div class="popup" role="dialog" aria-label="'+l.name+'"><button class="close" aria-label="Cerrar">×</button><div class="pop-header">'+robot(final?'achievement':state==='future'?'thinking':state==='done'?'correct':'explain')+'<div><h2>'+l.name+'</h2><p>'+(final?(done>=7?'Completaste esta unidad de ejemplo.':'Completa las lecciones para celebrar este logro.'):state==='future'?'Próximamente en la ruta.':state==='done'?'Ya completaste esta lección. Puedes repasar.':l.detail+'. Prueba visual sin conexión a la aplicación real.')+'</p></div></div>'+(state==='current'&&!final?'<button class="action" data-complete>Simular lección completada</button>':state==='done'?'<button class="action" data-close>Volver a la ruta</button>':'')+'</div>';
 $$('popup-root').querySelector('.close').focus();
}
$$('variants').onclick=e=>{let b=e.target.closest('[data-id]');if(b){selected=b.dataset.id;$$('popup-root').innerHTML='';render()}};
$$('route').onclick=e=>{let b=e.target.closest('[data-node]');if(b)popup(Number(b.dataset.node))};
$$('popup-root').onclick=e=>{if(e.target.closest('[data-complete]')){let previous=done;done=Math.min(7,done+1);$$('popup-root').innerHTML='';render(previous)}else if(e.target.closest('.close,[data-close]'))$$('popup-root').innerHTML=''};
$$('guide').onclick=()=>{$$('popup-root').innerHTML='<div class="popup" role="dialog" aria-label="Guía de unidad"><button class="close" aria-label="Cerrar">×</button><div class="pop-header">'+robot('explain')+'<div><h2>Guía de unidad</h2><p>Condiciones → ciclos → reto. Completa cada lección y repasa cuando lo necesites. Este recorrido solo demuestra la interfaz.</p></div></div></div>'};
$$('reset').onclick=()=>{done=2;$$('popup-root').innerHTML='';render()};
$$('reduced').onchange=e=>document.documentElement.classList.toggle('reduced',e.target.checked);
document.addEventListener('keydown',e=>{if(e.key==='Escape')$$('popup-root').innerHTML=''});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(render,100)});
render();
