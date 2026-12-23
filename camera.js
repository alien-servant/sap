const stops=[['Dewey Ave',116,-2.8,258,5],['Main Street',-5,4,80,4],['Berryhill',64,-7,146,23],['Water Street',121,17,15,3],['Courthouse',321,-3,162,11],['King & Bell',77,7,13,12],['Lee Avenue',122,120,125,5],['Skyline',185,154,337,-23,82],...fleet.positions.map(([name,x,z,a,b])=>[name,x,z,a*180/Math.PI,b*180/Math.PI])];
let yaw=0,pitch=0,flight=false,tour=false,elapsed=0,last=0,px=0,py=0,keys={},drag,stick,shadowAt=new V(1e4,0,0),p=cam.position;
const rad=PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),map=$('map'),ctx=map.getContext('2d');
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?78:59;cam.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.35:1.65));renderer.setSize(innerWidth,innerHeight)
}
function fly(on){flight=on;$('air').classList.toggle('active',on);$('air').textContent=on?'Walk':'Fly';if(!on)p.y=1.69}
function jump(i){
 let [name,x,z,a,b,h]=stops[i];fly(!!h);p.set(x,h||1.69,z);yaw=a*rad;pitch=b*rad;$('places').value=i
}
function stop(){tour=false;$('play').textContent='▶ Tour';$('play').classList.remove('active')}
function toggleTour(){
 if(tour){stop();return}
 map.style.display='none';tour=true;elapsed=0;$('play').textContent='Ⅱ Pause';$('play').classList.add('active');fly(true)
}
// Safety clearance above roofs on the return leg.
function glide(t){
 const phase=t%84;
 if(phase<46){
  p.set(345-phase*7.25,2.2+1.1*Math.sin(phase*.17)**2,-2.6);
  yaw=(266+9*Math.sin(phase*.27))*rad;pitch=.082
 }else{
  let u=(phase-46)/38;
  p.set(5+331*u,39+35*Math.sin(u*PI),-40-54*Math.sin(u*PI));
  yaw=PI-.6*Math.cos(PI*u);pitch=-.61
 }
}
function move(dt){
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-py,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+px;
 let v=dt*(flight?29:3.8)*(keys.ShiftLeft?3:1)/Math.max(1,Math.hypot(f,r));
 let x=p.x+v*(Math.sin(yaw)*f+Math.cos(yaw)*r),z=p.z+v*(-Math.cos(yaw)*f+Math.sin(yaw)*r);
 function open(a,b){return flight||!solids.some(([l,n,h,s])=>a>l-.32&&a<h+.32&&b>n-.32&&b<s+.32)}
 if(open(x,p.z))p.x=clamp(x,-4800,4800);
 if(open(p.x,z))p.z=clamp(z,-4800,4800);
 if(flight)p.y=clamp(p.y+v*f*Math.sin(pitch),2,180);
 else p.y=1.69
}
function drawMap(){
 ctx.fillStyle='#172128';ctx.fillRect(0,0,960,960);
 const scale= Math.max(Math.abs(p.x),Math.abs(p.z))<470?.9:.092;
 const path=pts=>{ctx.beginPath();for(let [x,z] of pts)ctx.lineTo(480+x*scale,480+z*scale)};
 ctx.fillStyle='#526069';
 for(let [,poly] of buildings){path(poly);ctx.fill()}
 ctx.strokeStyle='#aba79d';
 for(let [,w,line] of roads){path(line);ctx.lineWidth=Math.max(.8,w*scale*.65);ctx.stroke()}
 ctx.font='bold 21px system-ui';
 for(let [name,x,z] of scale>.5?[['MAIN',0,-50],['WATER',122,-50],['PARK',244,-50],['ELM',366,-50],['DEWEY AVE',-188,0],['LEE AVE',-188,122],['HOBSON AVE',-188,-122]]:[['Downtown',0,0]]){
  ctx.fillStyle='#10151c';ctx.fillRect(476+x*scale,458+z*scale,ctx.measureText(name).width+8,28);
  ctx.fillStyle='#fff';ctx.fillText(name,480+x*scale,480+z*scale)
 }
 ctx.fillStyle='#ffb856';ctx.beginPath();ctx.arc(480+p.x*scale,480+p.z*scale,11,0,PI*2);ctx.fill();
 ctx.fillText('N ↑     /     TAP TO FLY HERE',28,48);
 map.onclick=e=>{let b=map.getBoundingClientRect();fly(true);p.set(((e.clientX-b.left)/b.width-.5)*960/scale,50,((e.clientY-b.top)/b.height-.5)*960/scale);pitch=-.48;map.style.display='none'}
}
function frame(now){
 let dt=Math.min(.06,(now-last)/1000);last=now;
 if(tour)glide(elapsed+=dt);else move(dt);
 cam.rotation.set(pitch,-yaw,0,'YXZ');sky.position.copy(p);
 if(shadowAt.distanceTo(p)>24){
  shadowAt.copy(p);sun.target.position.set(p.x,0,p.z);sun.position.copy(sun.target.position).add(new V(-160,65,40));renderer.shadowMap.needsUpdate=true
 }
 let angle=(Math.round(yaw/rad)%360+360)%360;
 $('bearing').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(angle/45)%8]+'  '+String(angle).padStart(3,'0')+'°';
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
function start(){
 resize();jump(historicStart(stops));
 window.addEventListener("hashchange",()=>{stop();jump(historicStart(stops))});
 stops.forEach(([name],i)=>$('places').add(new Option(name,i)));
 $('places').onchange=e=>{stop();jump(+e.target.value);map.style.display='none'};
 $('play').onclick=toggleTour;
 $('air').onclick=()=>{stop();fly(!flight);if(flight)p.y=12};
 $('hide').onclick=$('restore').onclick=()=>{document.body.classList.toggle('clear');map.style.display='none'};
 $('atlas').onclick=()=>{stop();drawMap();map.style.display=map.style.display==='block'?'none':'block'};
 onresize=resize;
 onkeydown=e=>{if(e.code==='Escape'){document.body.classList.remove('clear');map.style.display='none'}else{keys[e.code]=true;stop()}};
 onkeyup=e=>keys[e.code]=false;onblur=()=>{keys={};px=py=0};
 $('view').onpointerdown=e=>{stop();drag=[e.pointerId,e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)};
 $('view').onpointermove=e=>{if(drag?.[0]===e.pointerId){yaw-=(e.clientX-drag[1])*.005;pitch=clamp(pitch+(e.clientY-drag[2])*.005,-1.54,1.54);drag=[e.pointerId,e.clientX,e.clientY]}};
 $('view').onlostpointercapture=()=>drag=null;
 const pad=$('pad');pad.onpointerdown=e=>{stop();stick=e.pointerId;pad.setPointerCapture(stick);pad.onpointermove(e)};
 pad.onpointermove=e=>{if(e.pointerId!==stick)return;let b=pad.getBoundingClientRect();px=clamp((e.clientX-b.left-b.width/2)/36,-1,1);py=clamp((e.clientY-b.top-b.height/2)/36,-1,1);pad.firstChild.style.transform='translate('+px*28+'px,'+py*28+'px)'};
 pad.onlostpointercapture=()=>{stick=null;px=py=0;pad.firstChild.style.transform=''};
 if(mobile)$('tip').textContent='Drag to look around　·　Use the stick to walk';
 setTimeout(()=>$('tip').style.opacity=0,4600);
 frame(performance.now());$('loading').remove()
}
build().catch(e=>{$('loading').textContent=e.message;console.error(e)})
