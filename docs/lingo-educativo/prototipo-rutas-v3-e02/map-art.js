/* Original vector environments. Geometry is generated from the same layout as the lesson buttons. */
function rect(x,y,w,h,r,fill,more=''){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`}
function g(x,y,scale,body){return `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`}
function flora(x,y,s=1,theme=0){let c=[['#598e48','#79bd58','#b9df8c'],['#238e7c','#48b8a7','#9be0c6'],['#8e72bc','#af94db','#d4bfef']][theme];return g(x,y,s,ellipse(0,16,23,6,'#244b35','opacity=".17"')+rect(-3,0,6,17,2,'#a67c50')+path('M0 10C-24 13-29-9-15-17C-19-31 4-39 12-23C29-26 35-8 20 1Q18 13 0 10Z','none',0,c[0])+path('M0 4C-23 8-24-9-12-16C-15-29 4-35 11-22C27-24 31-9 17-1Q14 9 0 4Z','none',0,c[1])+path('M-14-14Q-8-25 2-24','none',0,'none')+path('M-13-13Q-8-23 0-23',c[2],4)+path('M4 0q9-1 13-8',c[2],2,'none','opacity=".65"'))}
function shrubs(x,y,s=1,theme=0){let c=[['#7fa75a','#b1d77f'],['#5fa99a','#9ddbc6'],['#aa92ca','#d9c4ed']][theme];return g(x,y,s,ellipse(0,5,25,6,'#34574c','opacity=".13"')+path('M-23 5Q-29-5-17-12Q-12-18-5-10Q0-26 13-15Q28-16 25-3Q29 8 14 9H-10Z','none',0,c[0])+path('M-21 2Q-25-6-15-10Q-10-14-5-5Q1-20 12-12Q24-14 22-3Q23 5 13 5H-10Z','none',0,c[1])+circle(-11,-4,2,'#fff','opacity=".75"')+circle(9,-8,2,'#fff','opacity=".65"'))}
function flowers(x,y,s=1){return g(x,y,s,[[-10,0,'#f1b45e'],[4,-9,'#f1d270'],[14,1,'#e6a7c2']].map(([a,b,c])=>path('M'+a+' '+b+'v10','#83a75f',2)+circle(a,b,4,c)+circle(a,b,1.5,'#fff4ce')).join(''))}
function stones(x,y,s=1){return g(x,y,s,path('M-12 5l3-9 12-6 10 8-2 7Z','#abbfb2',1.5,'#d9e5da')+path('M-10 3l5-6 7-3', '#f5faf5',2)+ellipse(11,8,7,3,'#bdcfc2'))}
function trail(w){let body='';for(let i=0;i<8;i++){let edge=i%2===0?w-30:30, y=ys[i]+22;body+=i%3===0?flora(edge,y,.74):i%3===1?shrubs(edge,y,.76)+flowers(edge+(i%2?12:-12),y+25,.7):stones(edge,y,.83)+flowers(edge,y+18,.7)}
 return body+signYs.map((y,i)=>path('M16 '+(y+43)+'H'+(w-16),'#e7eee3',1.4,'none','stroke-dasharray="3 7"')).join('')}
function station(w){let body='';signYs.forEach((y,i)=>{let bottom=i<2?signYs[i+1]-11:H-12;let c=groups[i];body+=rect(7,y+39,w-14,bottom-y-39,20,c.soft,'opacity=".38"')+path('M18 '+(y+52)+'v'+(bottom-y-65),c.track,3)+path('M'+(w-18)+' '+(y+52)+'v'+(bottom-y-65),c.track,3);for(let j=y+72;j<bottom-17;j+=32)body+=circle(18,j,2,c.track)+circle(w-18,j,2,c.track);});
 return body+signYs.slice(1).map(y=>g(w/2,y+39,1,rect(-29,-8,58,16,8,'#ffffff','stroke="#dbe7eb" stroke-width="1.5"')+path('M-17 0h34','#9db9bd',2,'none','stroke-dasharray="2 5"'))).join('')}
function pcb(w){let b=rect(7,7,w-14,H-14,18,'none','stroke="#2b755c" stroke-width="1.25"')+rect(12,12,w-24,H-24,15,'none','stroke="#42684c" stroke-dasharray="2 8" opacity=".6"');for(let i=0;i<Math.ceil(H/94);i++){let y=48+i*94, lx=19+(i%3)*8,rx=w-lx;for(let side of [1,-1]){let x=side===1?lx:rx, k=side*10;let d='M'+x+' '+y+'v27l'+k+' 10v34';b+=path(d,'#1c7150',2)+circle(x,y,4,'#b7a460')+circle(x,y,2,'#183e2c')+circle(x+k,y+71,3,'#477750');}if(i%3===1)b+=g(37,y+13,.64,chipArt())+g(w-37,y+42,.64,chipArt());}
 for(let i=0;i<22;i++){let y=48+i*(H-86)/22;let ax=i%2?28:w-28; b+=`<text x="${ax}" y="${y}" font-family="monospace" text-anchor="middle" fill="#56b67d" opacity=".28" font-size="8">${i%3===0?'101':i%3===1?'010':'110'}</text>`}
 return b}
function chipArt(){let pins='';for(let i=0;i<4;i++){let x=-17+i*11; pins+=rect(x,-25,5,12,1,'#b79d58')+rect(x,13,5,12,1,'#b79d58')}return pins+rect(-24,-17,48,34,5,'#102e25','stroke="#4c9870" stroke-width="2"')+rect(-19,-12,38,24,3,'#1a4632')+path('M-10 -5l-5 5 5 5M10 -5l5 5-5 5M2 -6l-4 12','#8dde95',2)}
function islandOutline(w,y,b,i){let h=b-y;
const p=(a,t)=>[Math.round(a*w),Math.round(y+t*h)].join(' ');
const shape=i===1?
'M'+p(.16,.10)+' C'+p(.26,-.02)+' '+p(.45,.04)+' '+p(.54,.03)+' S'+p(.87,-.04)+' '+p(.94,.18)+' C'+p(1,.30)+' '+p(.86,.40)+' '+p(.89,.50)+' S'+p(1,.76)+' '+p(.91,.90)+' Q'+p(.84,1.04)+' '+p(.65,.98)+' Q'+p(.49,.91)+' '+p(.33,.98)+' Q'+p(.09,1.02)+' '+p(.06,.81)+' Q'+p(-.01,.66)+' '+p(.09,.52)+' Q'+p(.16,.45)+' '+p(.07,.33)+' Q'+p(.00,.17)+' '+p(.16,.10)+'Z':
'M'+p(.12,.14)+' C'+p(.26,-.05)+' '+p(.36,.05)+' '+p(.50,.04)+' Q'+p(.63,.04)+' '+p(.77,.08)+' Q'+p(.97,.07)+' '+p(.95,.30)+' Q'+p(.90,.43)+' '+p(.96,.55)+' Q'+p(1,.72)+' '+p(.87,.87)+' Q'+p(.80,1.01)+' '+p(.63,.97)+' Q'+p(.49,.89)+' '+p(.39,.97)+' Q'+p(.20,1.02)+' '+p(.09,.87)+' Q'+p(-.02,.72)+' '+p(.08,.51)+' Q'+p(.13,.41)+' '+p(.07,.31)+' Q'+p(.02,.21)+' '+p(.12,.14)+'Z';
return shape}
function island(w,v){const palettes=[['#a6ce76','#82a960','#80704f','#aa9368','#d9edb6'],['#92d7c3','#67b5a8','#557c73','#8db3a1','#d6f0d9'],['#c8b3e2','#ab89cc','#796b94','#a28fbd','#eee2f8']]; let out='';let bounds=signYs.map((y,i)=>[y+43,i<2?signYs[i+1]-12:H-19]);
 // water contours and shadow before drawing land
 bounds.forEach(([y,b],i)=>{let d=islandOutline(w,y,b,i), c=palettes[i];out+=`<path d="${d}" fill="#92c8d9" opacity=".4" transform="translate(0 23)"/><path d="${d}" fill="${c[2]}" transform="translate(0 15)"/><path d="${d}" fill="${c[3]}" transform="translate(0 9)"/><path d="${d}" fill="${c[1]}" transform="translate(0 5)"/><path d="${d}" fill="${c[4]}" stroke="${c[0]}" stroke-width="3"/>`;let inner=islandOutline(w-34,y+9,b-10,i);out+=`<path d="${inner}" transform="translate(17 0)" fill="none" stroke="${c[0]}" stroke-width="1.5" opacity=".68" stroke-dasharray="4 6"/>`;let idxs=topic.map((n,j)=>n.section===i?j:-1).filter(j=>j>=0);idxs.forEach((j,k)=>{let x=v.x[j]<50?w-44:44,py=ys[j]+12;out+=k===0?flora(x,py,.74,i)+shrubs(x+(x<w/2?14:-14),py+20,.45,i):k===1?shrubs(x,py,.82,i)+stones(x,py+17,.7):flora(x,py,.67,i)+flowers(x,py+18,.7)});});
 return out+signYs.slice(1).map(y=>path('M'+(w*.12)+' '+(y+28)+'q12 -6 25 0t25 0','#84c9df',2,'none','opacity=".52"')+path('M'+(w*.71)+' '+(y+12)+'q13 -5 25 0t25 0','#84c9df',2,'none','opacity=".52"')).join('')}
function pathSegment(x1,y1,x2,y2,mode){if(mode==='stations'||mode==='circuit'){let m=(y1+y2)/2,s=Math.sign(x2-x1),k=Math.min(25,Math.abs(x2-x1)/3);return 'M'+x1+' '+y1+'V'+(m-k)+'l'+(s*k)+' '+k+'H'+(x2-s*k)+'l'+(s*k)+' '+k+'V'+y2}return 'M'+x1+' '+y1+'C'+x1+' '+(y1+(y2-y1)*.59)+' '+x2+' '+(y2-(y2-y1)*.59)+' '+x2+' '+y2}
function mapArt(w,v,previous){let base=variant==='classic'?trail(w):variant==='stations'?station(w):variant==='circuit'?pcb(w):island(w,v),lines='', bridges='';let defs='<defs><linearGradient id="pcbshade" x2="1" y2="1"><stop stop-color="#123e2c"/><stop offset="1" stop-color="#09281e"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#eafaff"/><stop offset="1" stop-color="#cceefa"/></linearGradient><filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>';
 if(variant==='circuit')base=rect(0,0,w,H,22,'url(#pcbshade)')+base;
 if(variant==='islands')base=rect(0,0,w,H,22,'url(#water)')+base;
 for(let i=0;i<7;i++){let x1=v.x[i]*w/100,x2=v.x[i+1]*w/100,y1=ys[i],y2=ys[i+1],d=pathSegment(x1,y1,x2,y2,variant);let group=groups[topic[i+1].section],on=i<done,cross=topic[i].section!==topic[i+1].section;
 if(variant==='classic')lines+=path(d,'#e3e8d7',20)+path(d,'#faf7e9',15)+path(d,'#d1d9c5',1.7,'none','stroke-dasharray="2 10"')+(on?path(d,'#91ca57',7,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"'):'');
 if(variant==='stations')lines+=path(d,'#fff',17)+path(d,group.track,12)+path(d,'#fff',2,'none','opacity=".9"')+(on?path(d,group.bright,9,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"'):'');
 if(variant==='circuit')lines+=path(d,'#071f17',16)+path(d,'#a49556',10)+path(d,'#dbcc83',2.2)+(on?path(d,'#77ef6f',12,'none','filter="url(#glow)"')+path(d,'#53dd74',7,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"'):'')+circle(x1,y1,22,'none','stroke="#c6ab65" stroke-width="2" opacity=".65"');
 if(variant==='islands'){
 if(cross){let section=topic[i+1].section, bx=w/2,top=signYs[section]-22,bottom=signYs[section]+66;
 d='M'+x1+' '+y1+'C'+x1+' '+(y1+32)+' '+bx+' '+(top-22)+' '+bx+' '+top+'L'+bx+' '+bottom+'C'+bx+' '+(bottom+15)+' '+x2+' '+(y2-24)+' '+x2+' '+y2;
 let bridge='M'+bx+' '+top+'V'+bottom;
 bridges+=path(bridge,'#6cb4c2',33,'none','opacity=".30"')+rect(bx-13,top,26,bottom-top,4,'#795638')+rect(bx-11,top+1,22,bottom-top-2,3,'#d8ae79');
 for(let yy=top+4;yy<bottom-1;yy+=8)bridges+=path('M'+(bx-10)+' '+yy+'h20','#a07850',1.7)+path('M'+(bx-8)+' '+(yy+2)+'h16','#f0cf99',1);
 bridges+=path('M'+(bx-13)+' '+top+'V'+bottom+'M'+(bx+13)+' '+top+'V'+bottom,'#986a44',3);[top,bottom].forEach(yy=>bridges+=circle(bx-13,yy,3.5,'#815638')+circle(bx+13,yy,3.5,'#815638'));
 }
 lines+=path(d,'#9fbe95',17)+path(d,'#fff3ce',12)+(on?path(d,'#77bd56',5,'none','pathLength="1" class="path-on '+(i===previous?'new':'')+'"'):'');
 
 }
 }
 return '<svg class="map-bg" viewBox="0 0 '+w+' '+H+'" preserveAspectRatio="none" aria-hidden="true">'+defs+base+lines+bridges+'</svg>';
}
